import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  SubscribeMessage, MessageBody, ConnectedSocket
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { TicketService } from '../../modules/ticket/ticket.service';
import { CreateChatMessageDto } from '../../modules/ticket/dto/create-chat.dto';
import { forwardRef, Inject } from '@nestjs/common';
import { UserType } from '../../modules/lead/enums';
import {LeadService} from '../../modules/lead/lead.service';
import { CreateLeadChatDto } from '../../modules/lead/dto/create-lead-chat.dto';

@WebSocketGateway({ cors: true })
export class ChatGateway implements OnGatewayConnection {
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
    if (leadId) {
      await this.leadService.markAllLeadMessagesAsSeen(leadId);
      client.join(leadId);
      console.log(`Client joined room: ${leadId}`);
      // Join notification room for this lead
      client.join(`notification-lead-${leadId}`);
    }
    if (ticketId) {
      await this.ticketService.markAllTicketMessagesAsSeen(ticketId);
      client.join(`ticket-${ticketId}`);

      // Join notification room for this ticket
      client.join(`notification-ticket-${ticketId}`);
      console.log(`Client joined ticket room: ticket-${ticketId}`);
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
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
  @MessageBody() payload: { ticketId: string, message: string,senderType: UserType,senderId:string,attachmentIds?: string[] },
  @ConnectedSocket() client: Socket,
) {

   // First, mark all previous messages as seen
  await this.ticketService.markAllTicketMessagesAsSeen(payload.ticketId);
  const createChatDto: CreateChatMessageDto = {
        ticketId: payload.ticketId,
        message: payload.message,
        senderType: payload.senderType,
        attachmentIds: payload.attachmentIds || [],

      };

  const room = `ticket-${payload.ticketId}`;
  const notificationRoom = `notification-ticket-${payload.ticketId}`;
  await this.ticketService.addChatMessage(payload.senderId, createChatDto);
  const res= await this.ticketService.getTicketChatsv1(payload.ticketId, payload.senderId)
  this.server.to(room).emit('newMessage', {
    res
  });
    // Emit to the notification room - notification format
    this.server.to(notificationRoom).emit('ticketNotification', {
      type: 'NEW_MESSAGE',
      ticketId: payload.ticketId,
      senderId: payload.senderId,
      senderType: payload.senderType,
      message: this.truncateMessage(payload.message),
      timestamp: new Date().toISOString(),
      hasAttachments: payload.attachmentIds && payload.attachmentIds.length > 0,
      // Include a preview of the message for notification
      preview: this.truncateMessage(payload.message, 100)
    });
  
  
  
}
// Helper method to truncate message for notifications
private truncateMessage(message: string, maxLength: number = 50): string {
  if (!message) return '';
  if (message.length <= maxLength) return message;
  return message.substring(0, maxLength) + '...';
}

@SubscribeMessage('sendLeadMessage')
async handleSendMessagev1(
  @MessageBody() payload: { leadId: string, message: string,senderType: UserType,senderId:string,attachmentIds?: string[] },
  @ConnectedSocket() client: Socket,
) {

  // First, mark all previous messages as seen
  await this.leadService.markAllLeadMessagesAsSeen(payload.leadId);
  const createChatDto: CreateLeadChatDto = {
        message: payload.message,
        senderType: payload.senderType,
        attachmentIds: payload.attachmentIds || []
      };
  const room =payload.leadId;
  const notificationRoom = `notification-lead-${payload.leadId}`;
  await this.leadService.addChatMessage(payload.leadId,payload.senderId, createChatDto);
  const res= await this.leadService.getLeadChatsv1(payload.leadId)
  this.server.to(room).emit('getLeadMessage', {
    res
  });

  // Emit to the notification room - notification format
  this.server.to(notificationRoom).emit('leadNotification', {
    type: 'NEW_LEAD_MESSAGE',
    leadId: payload.leadId,
    senderId: payload.senderId,
    senderType: payload.senderType,
    message: this.truncateMessage(payload.message),
    timestamp: new Date().toISOString(),
    hasAttachments: payload.attachmentIds && payload.attachmentIds.length > 0,
    // Include a preview of the message for notification
    preview: this.truncateMessage(payload.message, 100)
  });
}

}
