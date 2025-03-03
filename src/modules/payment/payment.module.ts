import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { Payment, PaymentSchema } from './schemas/payment.schema';
import { LeadModule } from '../lead/lead.module';
import { ServiceModule } from '../service/service.module';
import { InvoiceGeneratorService } from './services/invoice-generator.service';
import { AttachmentModule } from '../attachment/attachment.module';
import {
  PaymentAssignment,
  PaymentAssignmentSchema,
} from './schemas/payment-assignment.schema';
import { OrganizationModule } from '../organization/organization.module';
import { UserModule } from '../user/user.module';
@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([{ name: Payment.name, schema: PaymentSchema }]),
    MongooseModule.forFeature([
      { name: PaymentAssignment.name, schema: PaymentAssignmentSchema },
    ]),
    forwardRef(() => LeadModule),
    forwardRef(() => ServiceModule),
    AttachmentModule,
    forwardRef(() => OrganizationModule),
    forwardRef(() => UserModule),
  ],
  controllers: [PaymentController],
  providers: [PaymentService, InvoiceGeneratorService],
  exports: [PaymentService],
})
export class PaymentModule {}
