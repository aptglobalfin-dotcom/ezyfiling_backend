import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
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
import { HttpResponseMessage } from 'src/common/enums/http-response-message';
import { CountryCode, ServiceCode } from '../service/enums';
import { UserType } from '../lead/enums';
import { OrganizationUser } from '../organization/schemas/organization-user.schema';

@Injectable()
export class TicketService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(ChatMessage.name) private chatModel: Model<ChatMessage>,
    @InjectModel(TicketLog.name) private ticketLogModel: Model<TicketLog>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(OrganizationUser.name)
    private readonly orgUserModel: Model<OrganizationUser>,
    private readonly attachmentService: AttachmentService,
    private readonly orgUserService: OrganizationUserService,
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
      const ticketNo = await this.generateTicketNo();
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

  async getAllTickets({
    status,
    type,
    service,
    page = 1,
    limit = 10,
    serviceIds,
    ticketId,
    sortOrder = 'desc'
  }: {
    status?: TicketStatus;
    type?: string;
    service?: string;
    page?: number;
    limit?: number;
    serviceIds?: string[];
    ticketId?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}) {
    const skip = (page - 1) * limit;
    const query: any = {};
  
    // Add filters to query
    if (status) {
      query.status = status;
    }
  
    if (type) {
      query.type = type;
    }
  
    if (service) {
      query.service = new Types.ObjectId(service);
    }
  
    if (serviceIds?.length) {
      query.service = { 
        $in: serviceIds.map(id => new Types.ObjectId(id)) 
      };
    }
  
    if (ticketId) {
      query._id = new Types.ObjectId(ticketId);
    }
  
    const [tickets, total] = await Promise.all([
      this.ticketModel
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
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limit),
      this.ticketModel.countDocuments(query)
    ]);
  
    return getSuccessResponse({
      tickets,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    }, HttpResponseMessage.OK);
  }
  
  
  // async getAllTickets(filters: {
  //   status?: TicketStatus;
  //   type?: string;
  //   service?: string;
  // }) {
  //   const query: any = {};

  //   if (filters.status) query.status = filters.status;
  //   if (filters.type) query.type = filters.type;
  //   if (filters.service) query.service = filters.service;
  //   const tickets = await this.ticketModel
  //     .find(query)
  //     .populate([
  //       {
  //         path: 'assignedTo',
  //         model: 'OrganizationUser',
  //         select: 'name email',
  //       },
  //       {
  //         path: 'createdBy',
  //         model: 'User',
  //         select: 'fullName email',
  //       },
  //       {
  //         path: 'service',
  //         model: 'Service',
  //         select: 'name',
  //       },
  //     ])
  //     .sort({ createdAt: -1 });
  //   return await getSuccessResponse(tickets, HttpResponseMessage.OK);
  // }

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

  // async getTicketById(ticketId: string, userId: string) {
  //   const ticket = await this.ticketModel
  //     .findById(ticketId)
  //     .populate([
  //       {
  //         path: 'assignedTo',
  //         model: 'OrganizationUser',
  //         select: 'name email',
  //       },
  //       {
  //         path: 'createdBy',
  //         model: 'User',
  //         select: 'fullName email mobile',
  //       },
  //       {
  //         path: 'service',
  //         model: 'Service',
  //         select: 'name',
  //       },
  //     ])
  //     .populate({
  //       path: 'attachments',
  //       model: 'Attachment',
  //       select: 'fileName fileUrl mimeType size',
  //     });

  //   if (!ticket) {
  //     throw new NotFoundException('Ticket not found');
  //   }

  //   if (!this.hasTicketAccess(ticket, userId)) {
  //     throw new ForbiddenException('Access denied to this ticket');
  //   }

  //   return getSuccessResponse(ticket, HttpResponseMessage.OK);
  // }

  async getTicketById(ticketId: string, userId: string) {
    const ticket = await this.ticketModel
      .findById(ticketId)
      .populate([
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

    await chatMessage.save();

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
      .populate('senderId', 'fullName email')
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
    const ticket = await this.ticketModel
        .findById(ticketId)
        .populate([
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

    const previousStatus = { 
        status: ticket.status,
        remarks: ticket.remarks
    };
    
    ticket.status = status;
    ticket.remarks = remarks || '';
    await ticket.save();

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
      .sort({ createdAt: -1 })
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
    const ticketLog = new this.ticketLogModel(logData);
    await ticketLog.save();
    return ticketLog;
  }


  private async hasTicketAccess(ticket: Ticket, userId: string): Promise<boolean> {
    const orgUser = await this.orgUserModel
      .findById(userId)
      .populate('role')
      .exec();
  
    // Grant access for admins and users with ticket management permissions
    if (orgUser?.role && orgUser.role.toString() === RoleName.ADMIN ||
    orgUser?.role && orgUser.role.toString() === RoleName.SUPER_ADMIN) {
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
    userId: string
) {
    // Get the raw ticket document instead of the success response
    const ticket = await this.ticketModel
        .findById(ticketId)
        .populate([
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
            remarks: ticket.remarks
        },
        newState: { 
            assignedTo: new Types.ObjectId(newAssigneeId),
            remarks
        },
        metadata: {
            updatedAt: new Date(),
            remarks
        }
    });

    return this.getTicketById(ticketId, userId);
}

  
}
