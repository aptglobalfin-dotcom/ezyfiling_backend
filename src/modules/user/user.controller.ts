import { Controller, Get } from '@nestjs/common';
import { UserService } from './user.service';
import { ExtractUserId } from 'src/common/decorators/extract-userid';

@Controller({
  version: '1',
  path: 'user',
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getUsers(@ExtractUserId() userId: string) {
    return this.userService.findById(userId);
  }
}
