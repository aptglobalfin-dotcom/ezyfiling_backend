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
    }
    if (ticketId) {
      await this.ticketService.markAllTicketMessagesAsSeen(ticketId);
      client.join(`ticket-${ticketId}`);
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
  await this.ticketService.addChatMessage(payload.senderId, createChatDto);
  const res= await this.ticketService.getTicketChatsv1(payload.ticketId, payload.senderId)
  this.server.to(room).emit('newMessage', {
    res
  });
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
  await this.leadService.addChatMessage(payload.leadId,payload.senderId, createChatDto);
  const res= await this.leadService.getLeadChatsv1(payload.leadId)
  this.server.to(room).emit('getLeadMessage', {
    res
  });
}

}
