import { Controller, Get } from '@nestjs/common';
import { UserService } from './services/user.service';
import { ExtractUserId } from '../../common/decorators/extract-userid';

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
}
