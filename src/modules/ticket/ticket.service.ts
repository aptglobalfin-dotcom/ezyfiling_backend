import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, PipelineStage } from 'mongoose';
import { User } from '../user/schemas/user.schema';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { CreateChatMessageDto } from './dto/create-chat.dto';
import { Ticket } from './schemas/ticket.schema';
import { ChatMessage } from './schemas/chat-message.schema';
import { TicketLog, TicketLogAction } from './schemas/ticket-log.schema';
import { TicketStatus } from '../../common/enums/ticket.enum';
import { AttachmentService } from '../attachment/attachment.service';
import { OrganizationUserService } from '../organization/services/org-user.service';
import { RoleName } from '../organization/enums/role-name.enum';
import { getSuccessResponse } from '../../utils/response/success.response';
import { HttpResponseMessage } from '../../common/enums/http-response-message';
import { CountryCode, ServiceCode } from '../service/enums';
import { UserType } from '../lead/enums';
import { OrganizationUser } from '../organization/schemas/organization-user.schema';
import { TicketFilterDto } from './dto/ticket-filter.dto';
import { TicketStatsFilterDto } from './dto/ticket-stats-filter.dto';
import { MailService } from '../../services/mail/mail.service';
import { Service } from '../service/schemas/service.schema';
interface PopulatedAssignedTo {
  _id: Types.ObjectId;
  name: string;
  email: string;
  id: string;
}

@Injectable()
export class TicketService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(ChatMessage.name) private chatModel: Model<ChatMessage>,
    @InjectModel(TicketLog.name) private ticketLogModel: Model<TicketLog>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(OrganizationUser.name)
    private readonly orgUserModel: Model<OrganizationUser>,
    @InjectModel(Service.name) private readonly serviceModel: Model<Service>,
    private readonly attachmentService: AttachmentService,
    private readonly orgUserService: OrganizationUserService,
    private readonly mailService: MailService,
  ) {}

  private async generateTicketNo(
    countryCode: CountryCode = CountryCode.INDIA,
    serviceCode: ServiceCode = ServiceCode.ITR_SERVICE,
  ): Promise<string> {
    const date = new Date();

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString();

    // Generate random 6 digit number
    const randomNum = Math.floor(100000 + Math.random() * 900000);

    return `${countryCode}/${serviceCode}/${day}${month}${year}/${randomNum}`;
  }

  async createTicket(userId: string, createTicketDto: CreateTicketDto) {
    const session = await this.ticketModel.startSession();
    session.startTransaction();

    try {
      const service: any = await this.serviceModel
        .findById(createTicketDto.serviceId)
        .populate({
          path: 'countries',
          model: 'Country',
        });
      if (!service) {
        throw new NotFoundException('Service not found');
      }
      const ticketNo = await this.generateTicketNo(
        service?.countries[0]?.code || CountryCode.INDIA,
        ServiceCode[service?.name] || ServiceCode.ITR_SERVICE,
      );
      const assignedUser =
        await this.orgUserService.findAvailableUserByRoleAndServiceId(
          RoleName.ADMIN,
          createTicketDto.serviceId,
        );

      if (!assignedUser) {
        throw new ForbiddenException('No user found for this service');
      }

      const ticket = new this.ticketModel({
        ...createTicketDto,
        ticketNo,
        createdBy: new Types.ObjectId(userId),
        assignedTo: assignedUser._id,
        service: new Types.ObjectId(createTicketDto.serviceId),
        status: TicketStatus.OPEN,
        attachments:
          createTicketDto.attachmentIds?.map((id) => new Types.ObjectId(id)) ||
          [],
      });
      await ticket.save({ session });

      // Send email notification
      try {
        const user = await this.userModel.findById(userId);
        const service = await this.serviceModel.findById(
          createTicketDto.serviceId,
        );
        this.mailService.sendTicketAssignedEmail(
          assignedUser.email,
          assignedUser.name,
          ticketNo,
          service.name,
          user.fullName,
          'Medium',
          TicketStatus.OPEN,
        );
      } catch (error) {
        console.log('Failed to send ticket assigned email:', error);
      }

      const chatMessage = new this.chatModel({
        ticketId: new Types.ObjectId(ticket.id),
        senderId: new Types.ObjectId(userId),
        message: createTicketDto.description,
        senderType: UserType.USER,
        attachments:
          createTicketDto.attachmentIds?.map((id) => new Types.ObjectId(id)) ||
          [],
      });
      await chatMessage.save({ session });

      // Update the attachment references in createTicket
      if (createTicketDto.attachmentIds?.length) {
        await this.attachmentService.updateAttachmentReferences(
          createTicketDto.attachmentIds,
          {
            ticketId: ticket.id,
            chatMessageId: chatMessage.id,
          },
        );
      }

      await this.createTicketLog({
        ticketId: new Types.ObjectId(ticket.id),
        performedBy: new Types.ObjectId(userId),
        action: TicketLogAction.TICKET_CREATED,
        newState: {
          status: TicketStatus.OPEN,
          assignedTo: assignedUser._id,
        },
        metadata: {
          type: createTicketDto.type,
          service: new Types.ObjectId(createTicketDto.serviceId),
        },
      });

      await this.createTicketLog({
        ticketId: new Types.ObjectId(ticket.id),
        performedBy: new Types.ObjectId(userId),
        action: TicketLogAction.ASSIGNEE_CHANGED,
        newState: {
          status: TicketStatus.OPEN,
          assignedTo: assignedUser._id,
        },
        metadata: {
          type: createTicketDto.type,
          service: createTicketDto.serviceId,
        },
      });

      await session.commitTransaction();

      return getSuccessResponse(ticket, HttpResponseMessage.OK);
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async getTickets(
    userId: string,
    filters: { status?: TicketStatus; type?: string; service?: string },
  ) {
    const query: any = { createdBy: new Types.ObjectId(userId) };
    if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;
    if (filters.service) query.service = filters.service;
    const tickets = await this.ticketModel
      .find(query)
      .populate([
        {
          path: 'assignedTo',
          model: 'OrganizationUser',
          select: 'name email',
        },
        {
          path: 'createdBy',
          model: 'User',
          select: 'fullName email',
        },
        {
          path: 'service',
          model: 'Service',
          select: 'name',
        },
      ])
      .sort({ createdAt: -1 });
    return await getSuccessResponse(tickets, HttpResponseMessage.OK);
  }

  async getAllTickets(filter: TicketFilterDto, userId?: string) {
    const pipeline: PipelineStage[] = [
      // First do the lookups
      {
        $lookup: {
          from: 'users',
          localField: 'createdBy',
          foreignField: '_id',
          pipeline: [{ $project: { fullName: 1, email: 1 } }],
          as: 'createdByUser',
        },
      },
      {
        $lookup: {
          from: 'organizationusers',
          localField: 'assignedTo',
          foreignField: '_id',
          pipeline: [{ $project: { name: 1, email: 1, countries: 1 } }],
          as: 'assignedToUser',
        },
      },
      {
        $lookup: {
          from: 'services',
          localField: 'service',
          foreignField: '_id',
          pipeline: [{ $project: { name: 1, countries: 1 } }],
          as: 'serviceData',
        },
      },
      // Then unwind the arrays to make them searchable
      {
        $addFields: {
          createdBy: { $arrayElemAt: ['$createdByUser', 0] },
          assignedTo: { $arrayElemAt: ['$assignedToUser', 0] },
          service: { $arrayElemAt: ['$serviceData', 0] },
        },
      },
      // Now apply all filters including search
      {
        $match: {
          ...(filter.status && { status: filter.status }),
          ...(filter.serviceIds?.length && {
            'service._id': {
              $in: filter.serviceIds.map((id) => new Types.ObjectId(id)),
            },
          }),
          ...(filter.assigneeIds?.length && {
            'assignedTo._id': {
              $in: filter.assigneeIds.map((id) => new Types.ObjectId(id)),
            },
          }),
          ...(filter.self &&
            userId && {
              'assignedTo._id': new Types.ObjectId(userId),
            }),
          // ...(filter.countryIds &&
          //   filter.countryIds.length && {
          //     'assignedTo.countries': {
          //       $in: filter.countryIds.map((id) => new Types.ObjectId(id)),
          //     },
          //   }),
          ...(filter.countryIds?.length && {
            'service.countries': {
              $in: filter.countryIds.map((id) => new Types.ObjectId(id)),
            },
          }),
          ...(filter.search && {
            $or: [
              { ticketNo: { $regex: filter.search, $options: 'i' } },
              {
                'createdBy.fullName': { $regex: filter.search, $options: 'i' },
              },
              { 'assignedTo.name': { $regex: filter.search, $options: 'i' } },
            ],
          }),
        },
      },
      // Project the final structure
      {
        $project: {
          _id: 1,
          ticketNo: 1,
          title: 1,
          description: 1,
          remarks: 1,
          status: 1,
          type: 1,
          attachments: 1,
          createdAt: 1,
          updatedAt: 1,
          __v: 1,
          createdBy: {
            _id: '$createdBy._id',
            email: '$createdBy.email',
            fullName: '$createdBy.fullName',
          },
          assignedTo: {
            $cond: {
              if: { $eq: ['$assignedTo', null] },
              then: null,
              else: {
                _id: '$assignedTo._id',
                name: '$assignedTo.name',
                email: '$assignedTo.email',
                countries: '$assignedTo.countries',
                role: '$assignedTo.role',
              },
            },
          },
          service: {
            _id: '$service._id',
            name: '$service.name',
          },
        },
      },
      // Finally do the pagination
      {
        $facet: {
          tickets: [
            { $sort: { createdAt: filter.sortOrder === 'asc' ? 1 : -1 } },
            { $skip: (filter.page - 1) * filter.limit },
            { $limit: filter.limit },
          ],
          totalCount: [{ $count: 'count' }],
        },
      },
    ];

    const [result] = await this.ticketModel.aggregate(pipeline);

    return getSuccessResponse(
      {
        tickets: result.tickets || [],
        pagination: {
          total: result.totalCount[0]?.count || 0,
          page: filter.page,
          limit: filter.limit,
          pages: Math.ceil((result.totalCount[0]?.count || 0) / filter.limit),
        },
      },
      HttpResponseMessage.OK,
    );
  }

  async getAssignedTickets(userId: string, status?: TicketStatus) {
    const query: any = { assignedTo: new Types.ObjectId(userId) };
    if (status) query.status = status;

    const tickets = await this.ticketModel
      .find(query)
      .populate([
        {
          path: 'assignedTo',
          model: 'OrganizationUser',
          select: 'name email',
        },
        {
          path: 'createdBy',
          model: 'User',
          select: 'fullName email',
        },
        {
          path: 'service',
          model: 'Service',
          select: 'name',
        },
      ])
      .sort({ createdAt: -1 });

    return getSuccessResponse(tickets, HttpResponseMessage.OK);
  }

  async getTicketById(ticketId: string, userId: string) {
    const ticket = await this.ticketModel.findById(ticketId).populate([
      {
        path: 'assignedTo',
        model: 'OrganizationUser',
        select: 'name email',
      },
      {
        path: 'createdBy',
        model: 'User',
        select: 'fullName email mobile',
      },
      {
        path: 'service',
        model: 'Service',
        select: 'name',
      },
    ]);

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (!this.hasTicketAccess(ticket, userId)) {
      throw new ForbiddenException('Access denied to this ticket');
    }

    return getSuccessResponse(ticket, HttpResponseMessage.OK);
  }

  async addChatMessage(userId: string, createChatDto: CreateChatMessageDto) {
    await this.getTicketById(createChatDto.ticketId, userId);

    const chatMessage = new this.chatModel({
      ticketId: new Types.ObjectId(createChatDto.ticketId),
      senderId: new Types.ObjectId(userId),
      senderType: createChatDto.senderType,
      message: createChatDto.message,
      attachments:
        createChatDto.attachmentIds?.map((id) => new Types.ObjectId(id)) || [],
    });

   const savedChat= await chatMessage.save();

    // Update attachment references
    if (createChatDto.attachmentIds?.length) {
      await this.attachmentService.linkAttachmentsToChat(
        createChatDto.attachmentIds,
        chatMessage.id,
      );
    }

    // TODO: Create a ticket log for the message
    // await this.createTicketLog({
    //   ticketId: ticket.id,
    //   performedBy: new Types.ObjectId(userId),
    //   action: TicketLogAction.MESSAGE_ADDED,
    //   metadata: {
    //     messageId: chatMessage._id,
    //     hasAttachments: chatMessage.attachmentIds.length > 0,
    //   },
    // });

    const chat = await chatMessage.populate([
      { path: 'senderId', select: 'fullName email' },
      {
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      },
    ]);
    return getSuccessResponse(chat, HttpResponseMessage.OK);
  }

  async getTicketChats(ticketId: string, userId: string) {
    await this.getTicketById(ticketId, userId);

    const chat = await this.chatModel
      .find({ ticketId: new Types.ObjectId(ticketId) })
      .sort({ createdAt: 1 })
      .populate('senderId', 'fullName email name')
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      });

    return getSuccessResponse(chat, HttpResponseMessage.OK);
  }

  async getTicketChatsv1(ticketId: string, userId: string) {
    await this.getTicketById(ticketId, userId);

    const chat = await this.chatModel
      .find({ ticketId: new Types.ObjectId(ticketId) })
      .sort({ createdAt: -1 })
      .limit(1)
      .populate('senderId', 'fullName email name')
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      });
      

    return getSuccessResponse(chat, HttpResponseMessage.OK);
  }

  async updateTicketStatus(
    ticketId: string,
    status: TicketStatus,
    remarks: string,
    userId: string,
  ) {
    const ticket = (await this.ticketModel.findById(ticketId).populate([
      {
        path: 'assignedTo',
        model: 'OrganizationUser',
        select: 'name email',
      },
      {
        path: 'createdBy',
        model: 'User',
        select: 'fullName email mobile',
      },
      {
        path: 'service',
        model: 'Service',
        select: 'name',
      },
    ])) as any;

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (!this.hasTicketAccess(ticket, userId)) {
      throw new ForbiddenException('Access denied to this ticket');
    }

    const previousStatus = {
      status: ticket.status,
      remarks: ticket.remarks,
    };

    ticket.status = status;
    ticket.remarks = remarks || '';
    await ticket.save();

    // Send email notification
    try {
      this.mailService.sendTicketStatusUpdateEmail(
        (ticket.assignedTo as PopulatedAssignedTo).email,
        (ticket.assignedTo as PopulatedAssignedTo).name,
        ticket.ticketNo,
        status,
      );
    } catch (error) {
      console.log('Failed to send ticket status update email:', error);
    }

    await this.createTicketLog({
      ticketId: ticket.id,
      performedBy: new Types.ObjectId(userId),
      action: TicketLogAction.STATUS_UPDATED,
      previousState: { status: previousStatus },
      newState: { status: ticket.status, remarks: ticket.remarks },
      metadata: {
        updatedAt: new Date(),
        remarks: remarks || '',
      },
    });

    return this.getTicketById(ticketId, userId);
  }

  async getTicketLogs(ticketId: string, userId: string) {
    await this.getTicketById(ticketId, userId);

    const ticketLogs = await this.ticketLogModel
      .find({ ticketId: new Types.ObjectId(ticketId) })
      .sort({ createdAt: 1 })
      .populate('performedBy', 'fullName email')
      .populate({
        path: 'newState.assignedTo',
        model: 'OrganizationUser',
        select: 'name email',
      });

    return getSuccessResponse(ticketLogs, HttpResponseMessage.OK);
  }

  // private async getRandomAssignee() {
  //   const assignee = await this.userModel.aggregate([{ $sample: { size: 1 } }]);
  //   return assignee[0];
  // }

  private async createTicketLog(logData: {
    ticketId: Types.ObjectId;
    performedBy: Types.ObjectId;
    action: TicketLogAction;
    previousState?: Record<string, any>;
    newState?: Record<string, any>;
    metadata?: Record<string, any>;
  }) {
    logData.ticketId = new Types.ObjectId(logData.ticketId);
    const ticketLog = new this.ticketLogModel(logData);
    await ticketLog.save();
    return ticketLog;
  }

  private async hasTicketAccess(
    ticket: Ticket,
    userId: string,
  ): Promise<boolean> {
    const orgUser = await this.orgUserModel
      .findById(userId)
      .populate('role')
      .exec();

    // Grant access for admins and users with ticket management permissions
    if (
      (orgUser?.role && orgUser.role.toString() === RoleName.ADMIN) ||
      (orgUser?.role && orgUser.role.toString() === RoleName.SUPER_ADMIN)
    ) {
      return true;
    }

    // For regular users, check if they created or are assigned to the ticket
    return (
      ticket.createdBy?._id.toString() === userId ||
      ticket.assignedTo?._id.toString() === userId
    );
  }

  async reassignTicket(
    ticketId: string,
    newAssigneeId: string,
    remarks: string,
    userId: string,
  ) {
    // Get the raw ticket document instead of the success response
    const ticket = await this.ticketModel.findById(ticketId).populate([
      {
        path: 'assignedTo',
        model: 'OrganizationUser',
        select: 'name email',
      },
      {
        path: 'createdBy',
        model: 'User',
        select: 'fullName email mobile',
      },
      {
        path: 'service',
        model: 'Service',
        select: 'name',
      },
    ]);

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (!this.hasTicketAccess(ticket, userId)) {
      throw new ForbiddenException('Access denied to this ticket');
    }

    const previousAssignee = ticket.assignedTo;
    ticket.assignedTo = new Types.ObjectId(newAssigneeId);
    await ticket.save();

    await this.createTicketLog({
      ticketId: ticket.id,
      performedBy: new Types.ObjectId(userId),
      action: TicketLogAction.ASSIGNEE_CHANGED,
      previousState: {
        assignedTo: previousAssignee,
        remarks: ticket.remarks,
      },
      newState: {
        assignedTo: new Types.ObjectId(newAssigneeId),
        remarks,
      },
      metadata: {
        updatedAt: new Date(),
        remarks,
      },
    });

    return this.getTicketById(ticketId, userId);
  }

  async getTicketStats(filters: TicketStatsFilterDto) {
    const pipeline: PipelineStage[] = [
      {
        $lookup: {
          from: 'organizationusers',
          localField: 'assignedTo',
          foreignField: '_id',
          pipeline: [{ $project: { _id: 1, countries: 1 } }],
          as: 'assignedToUser',
        },
      },
      {
        $lookup: {
          from: 'services',
          localField: 'service',
          foreignField: '_id',
          pipeline: [{ $project: { _id: 1, countries: 1 } }],
          as: 'serviceData',
        },
      },
      {
        $addFields: {
          assignedTo: { $arrayElemAt: ['$assignedToUser', 0] },
          service: { $arrayElemAt: ['$serviceData', 0] },
        },
      },
    ];

    // Add country filter after lookups
    if (filters.countryIds?.length) {
      pipeline.push({
        $match: {
          // 'assignedTo.countries': {
          //   $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
          // },
          'service.countries': {
            $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    // Add assignee filter
    if (filters.assigneeIds?.length) {
      pipeline.push({
        $match: {
          'assignedTo._id': {
            $in: filters.assigneeIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    // Add service filter
    if (filters.serviceIds?.length) {
      pipeline.push({
        $match: {
          'service._id': {
            $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    const [allTickets, openTickets, resolvedTickets, closedTickets] =
      await Promise.all([
        this.ticketModel.aggregate([...pipeline, { $count: 'count' }]),
        this.ticketModel.aggregate([
          ...pipeline,
          { $match: { status: TicketStatus.OPEN } },
          { $count: 'count' },
        ]),
        this.ticketModel.aggregate([
          ...pipeline,
          { $match: { status: TicketStatus.RESOLVED } },
          { $count: 'count' },
        ]),
        this.ticketModel.aggregate([
          ...pipeline,
          { $match: { status: TicketStatus.CLOSED } },
          { $count: 'count' },
        ]),
      ]);

    return getSuccessResponse(
      {
        total: allTickets[0]?.count || 0,
        open: openTickets[0]?.count || 0,
        resolved: resolvedTickets[0]?.count || 0,
        closed: closedTickets[0]?.count || 0,
      },
      HttpResponseMessage.OK,
    );
  }

  async markAllTicketMessagesAsSeen(ticketId: string,senderType?:string): Promise<void> {
    // Mark all messages in the ticket as seen except those sent by the current user
  const leadObjectId = new Types.ObjectId(ticketId);

  // Build the query conditionally
  const query: any = {
    ticketId: leadObjectId,
    isSeen: false,
  };

  if (senderType) {
    // If senderType is provided, determine the opposite usertype
    const usertype = senderType === "OrganizationUser" ? "User" : "OrganizationUser";
    query.senderType = usertype;
  }

  await this.chatModel.updateMany(query, {
    $set: { isSeen: true },
  });

}
}