import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '../../../common/decorators/public.decorator';
import { OrganizationAuthService } from '../services/org-auth.service';
import { OrgLoginDto } from '../dto/org-login.dto';

@Public()
@Controller({
  path: 'organization/auth',
  version: '1',
})
export class OrganizationAuthController {
  constructor(private readonly orgAuthService: OrganizationAuthService) {}

  @Post('login')
  async login(@Body() loginDto: OrgLoginDto) {
    return this.orgAuthService.login(loginDto);
  }

  @Post('refresh')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return this.orgAuthService.refreshToken(refreshToken);
  }
}
