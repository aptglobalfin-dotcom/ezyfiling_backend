import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  SubscribeMessage, MessageBody, ConnectedSocket
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { TicketService } from '../../modules/ticket/ticket.service';
import { CreateChatMessageDto } from '../../modules/ticket/dto/create-chat.dto';
import { forwardRef, Inject,Logger } from '@nestjs/common';
import { UserType } from '../../modules/lead/enums';
import {LeadService} from '../../modules/lead/lead.service';
import { CreateLeadChatDto } from '../../modules/lead/dto/create-lead-chat.dto';
import { CapitalGainsType } from 'src/modules/service/enums';

@WebSocketGateway({ cors: true })
export class ChatGateway implements OnGatewayConnection {
 private readonly logger = new Logger(ChatGateway.name);
 private userSocketMap: Map<string, Set<string>> = new Map();
 constructor(
        @Inject(forwardRef(() => TicketService))
        private readonly ticketService: TicketService,
        @Inject(forwardRef(() => LeadService))
        private readonly leadService:LeadService
      ) {}
  @WebSocketServer()
  server: Server;

  async handleConnection(client: Socket) {
    const leadId = client.handshake.query.leadId as string;
    const ticketId = client.handshake.query.ticketId as string;
    const userId = client.handshake.query.userId as string;

    if (userId) {
      client.data.userId = userId;
      
       // Add this socket to the user's socket set
       if (!this.userSocketMap.has(userId)) {
        this.userSocketMap.set(userId, new Set());
      }
      this.userSocketMap.get(userId).add(client.id);
      
      // Join a user-specific room
      client.join(`user-${userId}`);
     
    }

    if (leadId) {
      await this.leadService.markAllLeadMessagesAsSeen(leadId);
      client.join(leadId);
      console.log(`Client joined room: ${leadId}`);
  
    }
    if (ticketId) {
      await this.ticketService.markAllTicketMessagesAsSeen(ticketId);
      client.join(`ticket-${ticketId}`);
      console.log(`Client joined ticket room: ticket-${ticketId}`);
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    const userId = client.data.userId;
    
    if (userId && this.userSocketMap.has(userId)) {
      // Remove this socket from the user's socket set
      this.userSocketMap.get(userId).delete(client.id);
      
      // If no more sockets for this user, remove the user entry
      if (this.userSocketMap.get(userId).size === 0) {
        this.userSocketMap.delete(userId);
      }
    }
  }

  @SubscribeMessage('joinTicketRoom')
  handleJoinRoom(
    @MessageBody() ticketId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(ticketId);
    client.emit('joinedRoom', ticketId); // optional acknowledgment
  }

@SubscribeMessage('sendMessage')
async handleSendMessage(
  @MessageBody() payload: { ticketId: string, message: string,senderType: UserType,senderId:string,attachmentIds?: string[], recipientId?: string },
  @ConnectedSocket() client: Socket,
) {

   // First, mark all previous messages of sender as seen
  await this.ticketService.markAllTicketMessagesAsSeen(payload.ticketId,payload.senderType);
  const createChatDto: CreateChatMessageDto = {
        ticketId: payload.ticketId,
        message: payload.message,
        senderType: payload.senderType,
        attachmentIds: payload.attachmentIds || [],

      };

  const room = `ticket-${payload.ticketId}`;
  await this.ticketService.addChatMessage(payload.senderId, createChatDto);
  const res= await this.ticketService.getTicketChatsv1(payload.ticketId, payload.senderId)
  this.server.to(room).emit('newMessage', {
    res
  });

  // Get the ticket details to find the associated user and assigned admin
  try {
    const ticket = await this.ticketService.getTicketById(payload.ticketId, payload.senderId);
    const serviceName = ticket.data.service?.name || 'Unknown Service';
    const planName = ticket.data.plan?.name || 'Unknown Plan';
    // Determine who should receive the notification (the other party)
    let notificationRecipientId = '';
    
    if (payload.senderType === UserType.USER) {
      // If sender is a user, notify the assigned admin
      notificationRecipientId = ticket.data.assignedTo?._id?.toString();
    } else {
      // If sender is an admin, notify the user who created the ticket
      notificationRecipientId = ticket.data.createdBy?._id?.toString();
    }
    
    // If we have a recipient and they're not the sender, send them a notification
    if (notificationRecipientId && notificationRecipientId !== payload.senderId) {
      this.sendUserNotification(notificationRecipientId, {
        type: 'NEW_TICKET_MESSAGE',
        ticketId: payload.ticketId,
        ticketNo: ticket.data.ticketNo,
        service: serviceName,
        planName: planName,
        senderId: payload.senderId,
        senderName: payload.senderType === UserType.USER ? ticket.data.createdBy?.fullName : ticket.data.assignedTo?.fullName,
        senderType: payload.senderType,
        message: this.truncateMessage(payload.message),
        timestamp: new Date().toISOString(),
        hasAttachments: payload.attachmentIds && payload.attachmentIds.length > 0
      });
    }
    
    // If a specific recipient was provided, also notify them
    if (payload.recipientId && payload.recipientId !== payload.senderId && payload.recipientId !== notificationRecipientId) {
      this.sendUserNotification(payload.recipientId, {
        type: 'NEW_TICKET_MESSAGE',
        ticketId: payload.ticketId,
        ticketNo: ticket.data.ticketNo,
        senderId: payload.senderId,
        senderName: payload.senderType === UserType.USER ? ticket.data.createdBy?.fullName : ticket.data.assignedTo?.fullName,
        senderType: payload.senderType,
        message: this.truncateMessage(payload.message),
        timestamp: new Date().toISOString(),
        hasAttachments: payload.attachmentIds && payload.attachmentIds.length > 0
      });
    }
  } catch (error) {
    console.log(`Failed to send ticket notification: ${error.message}`);
  }

}

@SubscribeMessage('sendLeadMessage')
async handleSendMessagev1(
  @MessageBody() payload: { leadId: string, message: string,senderType: UserType,senderId:string,attachmentIds?: string[], recipientId?: string  },
  @ConnectedSocket() client: Socket,
) {

  
  // First, mark all previous messages of sender as seen
  await this.leadService.markAllLeadMessagesAsSeen(payload.leadId,payload.senderType);
  const createChatDto: CreateLeadChatDto = {
        message: payload.message,
        senderType: payload.senderType,
        attachmentIds: payload.attachmentIds || []
      };
  const room =payload.leadId;
  await this.leadService.addChatMessage(payload.leadId,payload.senderId, createChatDto);
  const res= await this.leadService.getLeadChatsv1(payload.leadId)
  this.server.to(room).emit('getLeadMessage', {
    res
  });

   // Get the lead details to find the associated user and assigned admin
   try {
    const lead = await this.leadService.getLeadById(payload.leadId);

    const serviceName = lead.data.plan?.service?.name || 'Unknown Service';
    const planName = lead.data.plan?.name || 'Unknown Plan';
    
    // Determine who should receive the notification (the other party)
    let notificationRecipientId = '';
    
    if (payload.senderType === UserType.USER) {
      // If sender is a user, notify the assigned admin
      notificationRecipientId = lead.data.assignedTo?._id?.toString();
    } else {
      // If sender is an admin, notify the user who created the lead
      notificationRecipientId = lead.data.createdBy?._id?.toString();
    }
    console.log("notificationRecipientId",notificationRecipientId)
    // If we have a recipient and they're not the sender, send them a notification
    if (notificationRecipientId && notificationRecipientId !== payload.senderId) {
      this.sendUserNotification(notificationRecipientId, {
        type: 'NEW_LEAD_MESSAGE',
        leadId: payload.leadId,
        leadNo: lead.data.leadNo,
        service: serviceName,
        planName: planName,
        senderId: payload.senderId,
        senderName: payload.senderType === UserType.USER ? lead.data.createdBy?.fullName : lead.data.assignedTo?.fullName,
        senderType: payload.senderType,
        message: this.truncateMessage(payload.message),
        timestamp: new Date().toISOString(),
        hasAttachments: payload.attachmentIds && payload.attachmentIds.length > 0
      });
    }

    
    // If a specific recipient was provided, also notify them
    if (payload.recipientId && payload.recipientId !== payload.senderId && payload.recipientId !== notificationRecipientId) {
      this.sendUserNotification(payload.recipientId, {
        type: 'NEW_LEAD_MESSAGE',
        leadId: payload.leadId,
        leadNo: lead.data.leadNo,
        senderId: payload.senderId,
        senderName: payload.senderType === UserType.USER ? lead.data.createdBy?.fullName : lead.data.assignedTo?.fullName,
        senderType: payload.senderType,
        message: this.truncateMessage(payload.message),
        timestamp: new Date().toISOString(),
        hasAttachments: payload.attachmentIds && payload.attachmentIds.length > 0
      });
    }
  } catch (error) {
    console.log(`Failed to send lead notification: ${error.message}`);
  }

  
}

sendUserNotification(userId: string, notification: any) {
  if (!userId) {
    this.logger.warn('Attempted to send notification to undefined userId');
    return false;
  }
  
  const userRoom = `user-${userId}`;
  this.server.to(userRoom).emit('userNotification', notification);
  this.logger.log(`Sent notification to user ${userId}: ${JSON.stringify(notification)}`);
  return true;
}

private truncateMessage(message: string, maxLength: number = 50): string {
  if (!message) return '';
  if (message.length <= maxLength) return message;
  return message.substring(0, maxLength) + '...';
}

}
