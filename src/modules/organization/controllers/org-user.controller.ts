import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { OrganizationUserService } from '../services/org-user.service';
import { CreateOrgUserDto } from '../dto/create-org-user.dto';
import { ExtractUserId } from '../../../common/decorators/extract-userid';
import { UpdateUserStatusDto } from '../dto/update-org-user-status.dto';
import { UpdateOrgUserDto } from '../dto/update-org-user.dto';
import { GetOrgUsersQueryDto } from '../dto/get-users.dto';
import { DeleteUserDto } from '../dto/delete-user.dto';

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

  @Patch(':id/status')
  updateUserStatus(
    @Param('id') id: string,
    @Body() updateUserStatusDto: UpdateUserStatusDto,
    @ExtractUserId() userId: string,
  ) {
    return this.orgUserService.updateUserStatus(
      id,
      updateUserStatusDto,
      userId,
    );
  }

  @Get('tree')
  getOrganizationTree(@Query() query: GetOrgUsersQueryDto) {
    return this.orgUserService.getOrganizationTree(query);
  }

  @Get('team')
  getUsersWithReportingTeam(@Query() query: GetOrgUsersQueryDto) {
    return this.orgUserService.getUsersWithReportingTeam(query);
  }

  @Get(':id/designation-logs')
  getDesignationLogs(@Param('id') id: string) {
    return this.orgUserService.getDesignationLogByUserId(id);
  }

  @Patch(':id')
  updateUser(
    @Param('id') id: string,
    @ExtractUserId() userId: string,
    @Body() updateUserDto: UpdateOrgUserDto,
  ) {
    return this.orgUserService.updateUser(id, updateUserDto, userId);
  }

  @Get('me')
  getUserById(@ExtractUserId() id: string) {
    return this.orgUserService.getUserById(id);
  }

  @Get(':userId')
  getUser(@Param('userId') userId: string) {
    return this.orgUserService.getUserById(userId);
  }

  @Get()
  getUsers(@Query() query: GetOrgUsersQueryDto) {
    return this.orgUserService.getUsers(query);
  }

  @Delete(':id')
  deleteUser(@Param() deleteUserDto: DeleteUserDto) {
    return this.orgUserService.deleteUser(deleteUserDto.id);
  }
}
