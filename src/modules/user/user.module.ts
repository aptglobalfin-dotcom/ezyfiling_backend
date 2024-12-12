import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UserService } from './services/user.service';
import { User, UserSchema } from './schemas/user.schema';
import { UserController } from './user.controller';
import { LoginLog, LoginLogSchema } from './schemas/login-log';
import { LoginLogService } from './services/login-log.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    MongooseModule.forFeature([
      { name: LoginLog.name, schema: LoginLogSchema },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService, LoginLogService],
  exports: [UserService, LoginLogService],
})
export class UserModule {}
