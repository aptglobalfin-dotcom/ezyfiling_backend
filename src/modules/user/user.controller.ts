import { Controller, Get, Post, Body, Patch } from '@nestjs/common';
import { UserService } from './services/user.service';
import { ExtractUserId } from '../../common/decorators/extract-userid';
import { hashPassword } from '../../utils/password/hash-password';

@Controller({
  version: '1',
  path: 'users',
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getUsers(@ExtractUserId() userId: string) {
    return this.userService.findById(userId);
  }

  @Post('reset-password')
  async resetPassword(
    @Body('newPassword') newPassword: string,
    @ExtractUserId() userId: string,
  ) {
    const hashedPassword = await hashPassword(newPassword);
    return this.userService.resetPassword(userId, hashedPassword);
  }

  @Patch('update-dob')
  async updateDob(
    @ExtractUserId() userId: string,
    @Body('dob') dob?: Date,
    @Body('anniversary') anniversary?: Date,
    @Body('phone') phone?: string,
  ) {
    return this.userService.updateDob(userId, dob, anniversary, phone);
  }

  @Patch('update-address')
  async updateAddress(
    @ExtractUserId() userId: string,
    @Body('address') address?: string,
    @Body('state') state?: string,
    @Body('country') country?: string,
  ) {
    return this.userService.updateAddress(userId,address, country,state);
  }
}
