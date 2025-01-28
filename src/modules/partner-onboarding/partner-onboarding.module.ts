import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PartnerOnboardingController } from './partner-onboarding.controller';
import { PartnerOnboardingService } from './partner-onboarding.service';
import { PartnerOnboardingSchema } from './schemas/partner-onboarding.schema';
import { AttachmentModule } from '../attachment/attachment.module';
import { ServiceModule } from '../service/service.module';
import { MailModule } from '../../services/mail/mail.module';
import { OrganizationModule } from '../organization/organization.module';
import { Role, RoleSchema } from '../organization/schemas/role.schema';
import {
  Designation,
  DesignationSchema,
} from '../organization/schemas/designation.schema';
@Module({
  imports: [
    OrganizationModule,
    MailModule,
    ServiceModule,
    AttachmentModule,
    MongooseModule.forFeature([
      { name: 'PartnerOnboarding', schema: PartnerOnboardingSchema },
      { name: Role.name, schema: RoleSchema },
      { name: Designation.name, schema: DesignationSchema },
    ]),
  ],
  controllers: [PartnerOnboardingController],
  providers: [PartnerOnboardingService],
})
export class PartnerOnboardingModule {}
