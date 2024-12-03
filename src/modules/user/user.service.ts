import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './schemas/user.schema';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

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

  async findOrCreateGoogleUser(googleUserData: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    googleId: string;
  }): Promise<User> {
    let user = await this.findByEmail(googleUserData.email);

    if (!user) {
      user = await this.createGoogleUser(googleUserData);
    }

    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id);
  }
}
