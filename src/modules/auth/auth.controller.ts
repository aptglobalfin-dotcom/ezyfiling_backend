import { Controller, Post, Body, Headers } from '@nestjs/common';

import { AuthService } from './auth.service';
import { GoogleTokenDto } from './dto/google-token.dto';
import { Public } from '../../common/decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyResetOtpDto } from './dto/verify-reset-otp.dto';
import { ResetPasswordWithTokenDto } from './dto/reset-password-with-token.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Public()
@Controller({
  version: '1',
  path: 'auth',
})
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('google')
  async googleAuth(@Body() googleTokenDto: GoogleTokenDto) {
    return this.authService.handleGoogleAuth(googleTokenDto.token);
  }

  @Post('send-otp')
  async sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authService.sendOtp(sendOtpDto);
  }

  @Post('verify-otp')
  async verifyOtp(
    @Headers('verification-token') verificationToken: string,
    @Body() verifyOtpDto: VerifyOtpDto,
  ) {
    return this.authService.verifyOtp(verificationToken, verifyOtpDto.otp);
  }

  // @Post('signup')
  // async signUp(
  //   @Body() signUpDto: SignUpDto,
  //   @Headers('verification-token') verificationToken: string,
  // ) {
  //   return this.authService.signUp(signUpDto, verificationToken);
  // }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  refreshToken(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  // forgot password flow

  @Post('forgot-password')
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto.email);
  }

  @Post('verify-reset-otp')
  async verifyResetOtp(@Body() verifyResetOtpDto: VerifyResetOtpDto) {
    return this.authService.verifyResetOtp(
      verifyResetOtpDto.email,
      verifyResetOtpDto.otp,
    );
  }

  @Post('reset-password')
  async resetPassword(
    @Headers('reset-token') resetToken: string,
    @Body() resetPasswordDto: ResetPasswordWithTokenDto,
  ) {
    return this.authService.resetPasswordWithToken(
      resetToken,
      resetPasswordDto.newPassword,
    );
  }
}
