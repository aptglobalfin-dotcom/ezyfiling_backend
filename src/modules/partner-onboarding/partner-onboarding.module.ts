import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PartnerOnboardingController } from './partner-onboarding.controller';
import { PartnerOnboardingService } from './partner-onboarding.service';
import { PartnerOnboardingSchema } from './schemas/partner-onboarding.schema';
import { AttachmentModule } from '../attachment/attachment.module';
import { ServiceModule } from '../service/service.module';
import { MailModule } from '../../services/mail/mail.module';
@Module({
  imports: [
    MailModule,
    ServiceModule,
    AttachmentModule,
    MongooseModule.forFeature([
      { name: 'PartnerOnboarding', schema: PartnerOnboardingSchema },
    ]),
  ],
  controllers: [PartnerOnboardingController],
  providers: [PartnerOnboardingService],
})
export class PartnerOnboardingModule {}
