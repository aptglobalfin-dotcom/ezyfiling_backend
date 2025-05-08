import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { ScheduleModule } from '@nestjs/schedule';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseConfigService } from '../../config/database/database.config';
import envValidation from '../../config/env/validation/env.validation';
import configuration from '../../config/env/env.config';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RedisModule } from '../../services/redis/redis.module';
import { MailModule } from '../../services/mail/mail.module';
// import { EncryptionInterceptor } from '../../common/interceptors/encryption.interceptor';
import { EncryptionModule } from '../../services/encryption/encryption.module';
// import { EncryptionExceptionFilter } from '../../common/exceptions/filter/global-exception.filter';
import { TicketModule } from '../ticket/ticket.module';
import { AttachmentModule } from '../attachment/attachment.module';
import { ServiceModule } from '../service/service.module';
import { OrganizationModule } from '../organization/organization.module';
import { LeadModule } from '../lead/lead.module';
import { PartnerOnboardingModule } from '../partner-onboarding/partner-onboarding.module';
import { PaymentModule } from '../payment/payment.module';
import { ReminderJob } from '../../services/cron/reminder.job';
import { ChatModule } from '../../services/socket/chat.module';
import{ NotificationModule } from '../notification/notification.module';
// The AppModule is the root module of the application.
// It imports other modules such as RoleModule, AuthModule, and UserModule,
// and configures global settings like ConfigModule, CacheModule, and MongooseModule.
@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: Joi.object(envValidation()),
      validationOptions: {
        abortEarly: false,
      },
    }),
    MongooseModule.forRootAsync({
      useClass: MongooseConfigService,
    }),
    JwtModule.register({ global: true }),
    UserModule,
    AuthModule,
    RedisModule,
    MailModule,
    EncryptionModule,
    TicketModule,
    AttachmentModule,
    ServiceModule,
    OrganizationModule,
    LeadModule,
    PartnerOnboardingModule,
    PaymentModule,
    ScheduleModule.forRoot(),
    ChatModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: EncryptionInterceptor,
    // },
    // {
    //   provide: APP_FILTER,
    //   useClass: EncryptionExceptionFilter,
    // },
    AppService,
    ReminderJob,
  ],
})
export class AppModule {}
