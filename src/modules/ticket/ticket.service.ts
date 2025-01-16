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

@Injectable()
export class TicketService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(ChatMessage.name) private chatModel: Model<ChatMessage>,
    @InjectModel(TicketLog.name) private ticketLogModel: Model<TicketLog>,
    @InjectModel(User.name) private userModel: Model<User>,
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

  async getAllTickets(filters: {
    status?: TicketStatus;
    type?: string;
    service?: string;
  }) {
    const query: any = {};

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
          select: 'fullName email',
        },
        {
          path: 'service',
          model: 'Service',
          select: 'name',
        },
      ])
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      });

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
    userId: string,
  ) {
    const ticket = await this.getTicketById(ticketId, userId);

    const previousStatus = ticket.status;
    ticket.status = status;
    await ticket.save();

    await this.createTicketLog({
      ticketId: ticket.id,
      performedBy: new Types.ObjectId(userId),
      action: TicketLogAction.STATUS_UPDATED,
      previousState: { status: previousStatus },
      newState: { status },
      metadata: {
        updatedAt: new Date(),
      },
    });

    return this.getTicketById(ticketId, userId);
  }

  async reassignTicket(
    ticketId: string,
    newAssigneeId: string,
    userId: string,
  ) {
    const ticket = await this.getTicketById(ticketId, userId);

    const previousAssignee = ticket.assignedTo;
    ticket.assignedTo = new Types.ObjectId(newAssigneeId);
    await ticket.save();

    await this.createTicketLog({
      ticketId: ticket.id,
      performedBy: new Types.ObjectId(userId),
      action: TicketLogAction.ASSIGNEE_CHANGED,
      previousState: { assignedTo: previousAssignee },
      newState: { assignedTo: new Types.ObjectId(newAssigneeId) },
      metadata: {
        updatedAt: new Date(),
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

  private hasTicketAccess(ticket: Ticket, userId: string): boolean {
    return (
      ticket.createdBy._id.toString() === userId ||
      ticket.assignedTo._id.toString() === userId
    );
  }
}
