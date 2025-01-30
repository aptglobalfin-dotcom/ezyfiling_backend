import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';

import { OrganizationService } from '../services/organization.service';
import { CreateDesignationDto } from '../dto/create-designation.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { Public } from '../../../common/decorators/public.decorator';
import { ExtractUserId } from '../../../common/decorators/extract-userid';

@Controller({
  path: 'organization',
  version: '1',
})
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get('permissions')
  getPermissions() {
    return this.organizationService.getPermissions();
  }

  @Get('roles')
  getRoles(@ExtractUserId() userId: string) {
    return this.organizationService.getRoles(userId);
  }

  @Get('designations')
  getDesignations() {
    return this.organizationService.getDesignations();
  }

  @Post('designations')
  createDesignation(@Body() createDesignationDto: CreateDesignationDto) {
    return this.organizationService.createDesignation(createDesignationDto);
  }

  @Put('roles/:id')
  updateRole(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.organizationService.updateRole(id, updateRoleDto);
  }

  @Public()
  @Post('seed')
  async seedOrganizationData() {
    return this.organizationService.seedOrganizationData();
  }
}
