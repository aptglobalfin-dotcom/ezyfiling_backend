import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '../../../common/decorators/public.decorator';
import { OrganizationAuthService } from '../services/org-auth.service';
import { OrgLoginDto } from '../dto/org-login.dto';
import { generateStrongPassword } from '../../../utils/password/generate-password';
import { hashPassword } from '../../../utils/password/hash-password';
import { ExtractUserId } from '../../../common/decorators/extract-userid';

@Controller({
  path: 'organization/auth',
  version: '1',
})
export class OrganizationAuthController {
  constructor(private readonly orgAuthService: OrganizationAuthService) {}

  @Public()
  @Post('login')
  async login(@Body() loginDto: OrgLoginDto) {
    return this.orgAuthService.login(loginDto);
  }

  @Public()
  @Post('refresh')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return this.orgAuthService.refreshToken(refreshToken);
  }
  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string) {
    const newPassword = generateStrongPassword(12);
    const hashedPassword = await hashPassword(newPassword);
    return this.orgAuthService.forgotPassword(
      email,
      newPassword,
      hashedPassword,
    );
  }

  @Post('reset-password')
  async resetPassword(
    @Body('newPassword') newPassword: string,
    @ExtractUserId() userId: string,
  ) {
    const hashedPassword = await hashPassword(newPassword);
    return this.orgAuthService.resetPassword(userId, hashedPassword);
  }
}
