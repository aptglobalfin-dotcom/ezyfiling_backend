import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LeadController } from './lead.controller';
import { LeadService } from './lead.service';
import { Lead, LeadSchema } from './schemas/lead.schema';
import { LeadChat, LeadChatSchema } from './schemas/lead-chat.schema';
import {
  LeadTimeline,
  LeadTimelineSchema,
} from './schemas/lead-timeline.schema';
import { AttachmentModule } from '../attachment/attachment.module';
import { OrganizationModule } from '../organization/organization.module';
import { LeadDocument, LeadDocumentSchema } from './schemas/document.schema';
import { ServiceModule } from '../service/service.module';
import { UserModule } from '../user/user.module';
import { PaymentModule } from '../payment/payment.module';
import { Ticket, TicketSchema } from '../ticket/schemas/ticket.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Lead.name, schema: LeadSchema },
      { name: LeadChat.name, schema: LeadChatSchema },
      { name: LeadTimeline.name, schema: LeadTimelineSchema },
      { name: LeadDocument.name, schema: LeadDocumentSchema },
      { name: Ticket.name, schema: TicketSchema },
    ]),
    forwardRef(() => UserModule),
    AttachmentModule,
    forwardRef(() => PaymentModule),
    forwardRef(() => ServiceModule),
    forwardRef(() => OrganizationModule),
  ],
  controllers: [LeadController],
  providers: [LeadService],
  exports: [LeadService],
})
export class LeadModule {}
