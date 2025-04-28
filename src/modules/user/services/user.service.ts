import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

import { User } from '../schemas/user.schema';
import { LoginLogService } from './login-log.service';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';
import { RedisService } from '../../../services/redis/redis.service';
import { PaymentService } from '../../payment/payment.service';
import { MailService } from '../../../services/mail/mail.service';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private loginLogService: LoginLogService,
    @Inject(forwardRef(() => RedisService))
    private readonly redisService: RedisService,
    @Inject(forwardRef(() => PaymentService))
    private paymentService: PaymentService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email });
  }

  async createGoogleUser(userData: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    googleId: string;
  }): Promise<User> {
    const user = new this.userModel({
      ...userData,
      isEmailVerified: true,
    });
    return user.save();
  }

  async findById(id: string): Promise<any> {
    const user = await this.userModel
      .findById(id)
      .select('-password -refreshToken')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const lastLoginLogs = await this.loginLogService.getLoginLogs(id);
    return getSuccessResponse(
      {
        user,
        lastLoginLogs,
      },
      HttpResponseMessage.OK,
    );
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<User> {
    return this.userModel
      .findByIdAndUpdate(userId, { refreshToken }, { new: true })
      .exec();
  }

  async create(userData: Partial<User>): Promise<User> {
    try {
      // Save user in the database
      const user = await this.userModel.create(userData);

      // Track user creation in Redis
      await this.redisService.trackUserCreation(user._id.toString());

      // Send welcome email
      try {
        await this.mailService.sendUserWelcomeEmail(
          user.email,
          user.fullName || 'User',
          `${this.configService.get('APP_URL')}/login`,
        );
      } catch (error) {
        this.logger.error('Failed to send welcome email:', error);
      }

      return user;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  async findByRefreshToken(refreshToken: string): Promise<User | null> {
    return this.userModel.findOne({ refreshToken }).exec();
  }

  async updatePassword(email: string, hashedPassword: string): Promise<User> {
    return this.userModel.findOneAndUpdate(
      { email },
      { password: hashedPassword },
      { new: true },
    );
  }

  async getUserIdsByLocation(country?: string, state?: string): Promise<any[]> {
    const query: any = {};

    if (country) {
      query.country = {
        $regex: new RegExp(country, 'i'),
      };
    }

    if (state) {
      query.state = {
        $regex: new RegExp(state, 'i'),
      };
    }

    const users = await this.userModel.find(query).select('_id');
    return users.map((user) => user._id);
  }
  async resetPassword(userId: string, hashedPassword: string) {
    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    user.password = hashedPassword;
    await user.save();

    return getSuccessResponse(
      { message: 'Password updated successfully' },
      HttpResponseMessage.OK,
    );
  }

  async updateDob(
    userId: string,
    dob?: Date,
    anniversary?: Date,
    phone?: string,
  ): Promise<any> {
    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dob) {
      user.dob = dob;
    }

    if (anniversary) {
      user.anniversary = anniversary;
    }
    if (phone) {
      user.phone = phone;
    }

    await user.save();

    return getSuccessResponse(user, HttpResponseMessage.OK);
  }

  async updateAddress(
    userId: string,
    address?: string,
    country?: string,
    state?: string,
  ): Promise<any> {
    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (address) {
      user.address = address;
    }

    if (state) {
      user.state = state;
    }
    
    if (country) {
      user.country = country;
    }
   

    await user.save();

    return getSuccessResponse(user, HttpResponseMessage.OK);
  }

  async hasUserPurchased(userId: string): Promise<boolean> {
    // Check if the user has any payments in the payment service
    const payment = await this.paymentService.findPaymentByUserId(userId);
    return !!payment;
  }
}
