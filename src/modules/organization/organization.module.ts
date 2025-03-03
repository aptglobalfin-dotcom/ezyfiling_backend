import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  OrganizationUser,
  OrganizationUserSchema,
} from './schemas/organization-user.schema';
import { Role, RoleSchema } from './schemas/role.schema';
import { Designation, DesignationSchema } from './schemas/designation.schema';
import { OrganizationController } from './controllers/organization.controller';
import { OrganizationService } from './services/organization.service';
import { OrgLoginLog, OrgLoginLogSchema } from './schemas/org-login-log.schema';
import { OrganizationAuthService } from './services/org-auth.service';
import { OrganizationAuthController } from './controllers/org-auth.controller';
import { OrganizationUserController } from './controllers/org-user.controller';
import { OrganizationUserService } from './services/org-user.service';
import { MailModule } from '../../services/mail/mail.module';
import {
  DesignationLog,
  DesignationLogSchema,
} from './schemas/designation-log.schema';
import { ServiceModule } from '../service/service.module';

@Module({
  imports: [
    MailModule,
    MongooseModule.forFeature([
      { name: OrganizationUser.name, schema: OrganizationUserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: Designation.name, schema: DesignationSchema },
      { name: OrgLoginLog.name, schema: OrgLoginLogSchema },
      { name: DesignationLog.name, schema: DesignationLogSchema },
    ]),
    forwardRef(() => ServiceModule),
  ],
  controllers: [
    OrganizationController,
    OrganizationAuthController,
    OrganizationUserController,
  ],
  providers: [
    OrganizationService,
    OrganizationAuthService,
    OrganizationUserService,
  ],
  exports: [OrganizationUserService],
})
export class OrganizationModule {}
