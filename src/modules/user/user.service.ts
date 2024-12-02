import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email });
  }

  async createGoogleUser(userData: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    googleId: string;
  }): Promise<UserDocument> {
    const user = new this.userModel({
      ...userData,
      isEmailVerified: true,
    });
    return user.save();
  }

  async findOrCreateGoogleUser(googleUserData: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    googleId: string;
  }): Promise<UserDocument> {
    let user = await this.findByEmail(googleUserData.email);

    if (!user) {
      user = await this.createGoogleUser(googleUserData);
    }

    return user;
  }
}
