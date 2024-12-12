import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { LoginLog } from '../schemas/login-log';
import { CreateLoginLogDto } from '../../auth/dto/create-login-log.dto';

@Injectable()
export class LoginLogService {
  constructor(
    @InjectModel(LoginLog.name) private loginLogModel: Model<LoginLog>,
  ) {}

  async createLoginLog(createLoginLogDto: CreateLoginLogDto) {
    return this.loginLogModel.create({
      userId: createLoginLogDto.userId,
      ipAddress: createLoginLogDto.ipAddress,
      userAgent: createLoginLogDto.userAgent,
      deviceType: createLoginLogDto.deviceType,
      browser: createLoginLogDto.browser,
      location: createLoginLogDto.location,
    });
  }

  async getLoginLogs(userId: string) {
    return await this.loginLogModel
      .find({ userId: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('ipAddress deviceType browser location createdAt')
      .lean()
      .exec();
  }
}
