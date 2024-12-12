import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from '../schemas/user.schema';
import { LoginLogService } from './login-log.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private loginLogService: LoginLogService,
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
    return {
      user,
      lastLoginLogs,
    };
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
      return await this.userModel.create(userData);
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
}
