import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrganizationUserService } from '../services/org-user.service';
import { CreateOrgUserDto } from '../dto/create-org-user.dto';
import { ExtractUserId } from '../../../common/decorators/extract-userid';

@Controller({
  path: 'organization/user',
  version: '1',
})
export class OrganizationUserController {
  constructor(private readonly orgUserService: OrganizationUserService) {}

  @Post()
  createUser(@Body() createOrgUserDto: CreateOrgUserDto) {
    return this.orgUserService.createUser(createOrgUserDto);
  }

  @Get('me')
  getUserById(@ExtractUserId() id: string) {
    return this.orgUserService.getUserById(id);
  }

  @Get()
  getUsers() {
    return this.orgUserService.getUsers();
  }
}
