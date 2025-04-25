import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TicketController } from './ticket.controller';
import { TicketService } from './ticket.service';
import { Ticket, TicketSchema } from './schemas/ticket.schema';
import { ChatMessage, ChatMessageSchema } from './schemas/chat-message.schema';
import { TicketLog, TicketLogSchema } from './schemas/ticket-log.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { AttachmentModule } from '../attachment/attachment.module';
import { OrganizationModule } from '../organization/organization.module';
import {
  OrganizationUser,
  OrganizationUserSchema,
} from '../organization/schemas/organization-user.schema';
import { Service, ServiceSchema } from '../service/schemas/service.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Ticket.name, schema: TicketSchema },
      { name: ChatMessage.name, schema: ChatMessageSchema },
      { name: TicketLog.name, schema: TicketLogSchema },
      { name: User.name, schema: UserSchema },
      { name: OrganizationUser.name, schema: OrganizationUserSchema },
      { name: Service.name, schema: ServiceSchema },
    ]),
    AttachmentModule,
    OrganizationModule,
  ],
  controllers: [TicketController],
  providers: [TicketService],
  exports: [TicketService],
})
export class TicketModule {}
