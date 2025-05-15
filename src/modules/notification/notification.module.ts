import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { Lead, LeadSchema } from '../lead/schemas/lead.schema';
import { LeadChat, LeadChatSchema } from '../lead/schemas/lead-chat.schema';
import { Ticket, TicketSchema } from '../ticket/schemas/ticket.schema';
import { ChatMessage, ChatMessageSchema } from '../ticket/schemas/chat-message.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Lead.name, schema: LeadSchema },
      { name: LeadChat.name, schema: LeadChatSchema },
      { name: Ticket.name, schema: TicketSchema },
      { name: ChatMessage.name, schema: ChatMessageSchema },
    ]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
