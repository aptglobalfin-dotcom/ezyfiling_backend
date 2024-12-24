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

@Injectable()
export class TicketService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(ChatMessage.name) private chatModel: Model<ChatMessage>,
    @InjectModel(TicketLog.name) private ticketLogModel: Model<TicketLog>,
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly attachmentService: AttachmentService,
  ) {}

  async createTicket(userId: string, createTicketDto: CreateTicketDto) {
    const session = await this.ticketModel.startSession();
    session.startTransaction();

    try {
      const assignedUser = await this.getRandomAssignee();

      const ticket = new this.ticketModel({
        ...createTicketDto,
        createdBy: new Types.ObjectId(userId),
        assignedTo: assignedUser._id,
        status: TicketStatus.OPEN,
        attachments:
          createTicketDto.attachmentIds?.map((id) => new Types.ObjectId(id)) ||
          [],
      });
      await ticket.save({ session });

      const chatMessage = new this.chatModel({
        ticketId: ticket._id,
        senderId: new Types.ObjectId(userId),
        message: createTicketDto.description,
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
          service: createTicketDto.service,
        },
      });

      await session.commitTransaction();

      return ticket;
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

    return this.ticketModel
      .find(query)
      .populate('assignedTo', 'fullName email')
      .sort({ createdAt: -1 });
  }

  async getAssignedTickets(userId: string, status?: TicketStatus) {
    const query: any = { assignedTo: new Types.ObjectId(userId) };
    if (status) query.status = status;

    return this.ticketModel
      .find(query)
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });
  }

  async getTicketById(ticketId: string, userId: string) {
    const ticket = await this.ticketModel
      .findById(ticketId)
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName email')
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

    return ticket;
  }

  async addChatMessage(userId: string, createChatDto: CreateChatMessageDto) {
    const ticket = await this.getTicketById(createChatDto.ticketId, userId);

    const chatMessage = new this.chatModel({
      ticketId: ticket._id,
      senderId: new Types.ObjectId(userId),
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

    return chatMessage.populate([
      { path: 'senderId', select: 'fullName email' },
      {
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      },
    ]);
  }

  async getTicketChats(ticketId: string, userId: string) {
    await this.getTicketById(ticketId, userId);

    return this.chatModel
      .find({ ticketId: new Types.ObjectId(ticketId) })
      .sort({ createdAt: 1 })
      .populate('senderId', 'fullName email')
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      });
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
      ticketId: new Types.ObjectId(ticket.id),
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

    return this.ticketLogModel
      .find({ ticketId: new Types.ObjectId(ticketId) })
      .sort({ createdAt: -1 })
      .populate('performedBy', 'fullName email');
  }

  private async getRandomAssignee() {
    const assignee = await this.userModel.aggregate([{ $sample: { size: 1 } }]);
    return assignee[0];
  }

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
