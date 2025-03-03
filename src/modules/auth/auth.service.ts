import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JsonWebTokenError, JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import * as bcrypt from 'bcrypt';

import { UserService } from '../user/services/user.service';
import { getSuccessResponse } from '../../utils/response/success.response';
import { HttpResponseMessage } from '../../common/enums/http-response-message';
import { LoginDto } from './dto/login.dto';
import { RedisService } from '../../services/redis/redis.service';
import { MailService } from '../../services/mail/mail.service';
import { IPasswordResetPayload } from './interfaces/password-reset-token';
import { SendOtpDto } from './dto/send-otp.dto';
import { hashPassword } from '../../utils/password/hash-password';
import { IVerificationTokenPayload } from './interfaces/verification-token';
import { LoginLogService } from '../user/services/login-log.service';
import { CreateLoginLogDto } from './dto/create-login-log.dto';
import { generateSixDigitOtp } from 'src/utils/otp/otp';
import { IAuthTokenPayload } from 'src/common/interfaces/token.payload.interface';
import { TokenType } from '../../common/enums/token.enum';
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private googleClient: OAuth2Client;
  private readonly googleClientId: string;
  private readonly googleClientSecret: string;
  private readonly googleCallbackUrl: string;
  private readonly jwtSecret: string;
  private readonly jwtExpiresIn: string;
  private readonly jwtRefreshSecret: string;
  private readonly jwtRefreshExpiresIn: string;

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisService: RedisService,
    private readonly mailService: MailService,
    private loginLogService: LoginLogService,
  ) {
    this.googleClientId = this.configService.get('googleClientId');
    this.googleClientSecret = this.configService.get('googleClientSecret');
    this.googleCallbackUrl = this.configService.get('googleCallbackUrl');
    this.jwtSecret = this.configService.get('jwtAccessTokenSecret');
    this.jwtExpiresIn = this.configService.get('jwtAccessTokenExpiresIn');
    this.jwtRefreshSecret = this.configService.get('jwtRefreshTokenSecret');
    this.jwtRefreshExpiresIn = this.configService.get(
      'jwtRefreshTokenSecretExpiresIn',
    );
    this.googleClient = new OAuth2Client({
      clientId: this.googleClientId,
      clientSecret: this.googleClientSecret,
      redirectUri: this.googleCallbackUrl,
    });
  }

  async verifyGoogleToken(code: string): Promise<TokenPayload> {
    try {
      // Get tokens from Google using the authorization code
      const { tokens } = await this.googleClient.getToken(code);

      // Get user info from the ID token
      const ticket = await this.googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: this.googleClientId,
      });

      const payload: TokenPayload = ticket.getPayload();

      this.logger.debug('Google payload:', payload);

      if (!payload) {
        throw new UnauthorizedException('Invalid token payload');
      }

      // this.logger.log('payload :>> ', payload);
      return payload;
    } catch (error) {
      this.logger.error('Google auth error:', error);
      throw new UnauthorizedException('Failed to verify with Google');
    }
  }

  async handleGoogleAuth(token: string) {
    const googleUserData = await this.verifyGoogleToken(token);

    // Check if user exists
    const existingUser = await this.userService.findByEmail(
      googleUserData.email,
    );

    if (existingUser) {
      // Handle login flow
      return getSuccessResponse(
        await this.generateTokens(existingUser.id, existingUser.email),
        HttpResponseMessage.OK,
      );
    }

    // Handle signup flow
    const newUser = await this.userService.create({
      email: googleUserData.email,
      fullName: googleUserData.name,
    });

    return getSuccessResponse(
      await this.generateTokens(newUser.id, newUser.email),
      HttpResponseMessage.OK,
    );
  }

  private async generateTokens(userId: string, email: string) {
    // this.logger.log('userId:', userId);
    // this.logger.log('email:', email);
    // this.logger.log('this.jwtSecret:', this.jwtSecret);
    // this.logger.log('this.jwtExpiresIn:', this.jwtExpiresIn);
    // this.logger.log('this.jwtRefreshSecret:', this.jwtRefreshSecret);
    // this.logger.log('this.jwtRefreshExpiresIn:', this.jwtRefreshExpiresIn);
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email, tokenType: TokenType.USER } as IAuthTokenPayload,
        {
          secret: this.jwtSecret,
          expiresIn: this.jwtExpiresIn,
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, email, tokenType: TokenType.USER } as IAuthTokenPayload,
        {
          secret: this.jwtRefreshSecret,
          expiresIn: this.jwtRefreshExpiresIn,
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  async sendOtp(sendOtpDto: SendOtpDto) {
    const otp = generateSixDigitOtp();
    // const otp = '123456';
    const user = await this.userService.findByEmail(sendOtpDto.email);
    if (user) {
      throw new NotFoundException('Email already exists');
    }
    const hashedPassword = await hashPassword(sendOtpDto.password);

    const verificationTokenPayload: IVerificationTokenPayload = {
      fullName: sendOtpDto.fullName,
      email: sendOtpDto.email,
      phone: sendOtpDto.phone,
      password: hashedPassword,
    };
    const token = await this.jwtService.signAsync(verificationTokenPayload, {
      secret: this.jwtSecret,
      expiresIn: this.jwtExpiresIn,
      audience: 'signup',
    });

    // Store OTP in Redis with token as key
    await this.redisService.setOtp(token, otp);

    // Send OTP via email
    await this.mailService.sendOtpEmail(sendOtpDto.email, otp);

    return getSuccessResponse({ token }, HttpResponseMessage.OK);
  }

  async verifyOtp(verificationToken: string, submittedOtp: string) {
    try {
      const decoded: IVerificationTokenPayload =
        await this.jwtService.verifyAsync(verificationToken, {
          secret: this.jwtSecret,
        });

      // Get OTP from Redis using token
      const storedOtp = await this.redisService.getOtp(verificationToken);

      // Check if OTP exists in Redis (expired case)
      if (!storedOtp) {
        throw new UnauthorizedException(
          'OTP has expired. Please request a new one.',
        );
      }

      // Compare submitted OTP with stored OTP (wrong OTP case)
      if (storedOtp !== submittedOtp) {
        throw new UnauthorizedException('Invalid OTP. Please try again.');
      }

      // Delete OTP from Redis after successful verification
      await this.redisService.deleteOtp(verificationToken);

      const user = await this.userService.create({
        fullName: decoded.fullName,
        email: decoded.email,
        phone: decoded.phone,
        password: decoded.password,
      });

      return getSuccessResponse(user, HttpResponseMessage.OK);
    } catch (error) {
      this.logger.error('Error verifying OTP:', error);

      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException(
          'Invalid or expired verification token',
        );
      }

      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    const user: any = await this.userService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException(
        'Please login with Google or set a password',
      );
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id, user.email);
    await this.userService.updateRefreshToken(user.id, tokens.refreshToken);
    const loginLogPayload: CreateLoginLogDto = {
      userId: user.id,
      ipAddress: loginDto.ipAddress,
      userAgent: loginDto.userAgent,
      deviceType: loginDto.deviceType,
      browser: loginDto.browser,
      location: loginDto.location,
    };
    await this.loginLogService.createLoginLog(loginLogPayload);

    return getSuccessResponse(tokens, HttpResponseMessage.OK);
  }

  async refreshToken(refreshToken: string) {
    try {
      // Verify the refresh token
      await this.jwtService.verifyAsync(refreshToken, {
        secret: this.jwtRefreshSecret,
      });

      const user = await this.userService.findByRefreshToken(refreshToken);
      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens(user._id.toString(), user.email);

      return getSuccessResponse(
        { accessToken: tokens.accessToken, refreshToken: refreshToken },
        HttpResponseMessage.OK,
      );
    } catch (error) {
      // Handle token verification errors
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Refresh token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid refresh token');
      } else {
        // Log unexpected errors
        this.logger.error('Error during token refresh:', error);
        throw new UnauthorizedException('Failed to refresh token');
      }
    }
  }

  async forgotPassword(email: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const otp = generateSixDigitOtp();
    // const otp = '123456';
    await this.redisService.setOtp(email, otp);

    // Send OTP via email
    await this.mailService.sendPasswordResetEmail(email, otp);

    return getSuccessResponse(
      { message: 'OTP sent successfully' },
      HttpResponseMessage.OK,
    );
  }

  async verifyResetOtp(email: string, otp: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const storedOtp = await this.redisService.getOtp(email);
    if (!storedOtp || storedOtp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    const resetTokenPayload: IPasswordResetPayload = {
      email,
      type: 'password-reset',
    };

    const resetToken = await this.jwtService.signAsync(resetTokenPayload, {
      secret: this.jwtSecret,
      expiresIn: this.jwtExpiresIn,
    });

    await this.redisService.deleteOtp(email);

    return getSuccessResponse({ resetToken }, HttpResponseMessage.OK);
  }

  async resetPasswordWithToken(resetToken: string, newPassword: string) {
    try {
      const payload: IPasswordResetPayload = await this.jwtService.verifyAsync(
        resetToken,
        { secret: this.jwtSecret },
      );
      if (payload.type !== 'password-reset') {
        throw new BadRequestException('Invalid reset token');
      }

      const user = await this.userService.findByEmail(payload.email);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.password) {
        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
          throw new BadRequestException(
            'New password must be different from old password',
          );
        }
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await this.userService.updatePassword(payload.email, hashedPassword);

      return getSuccessResponse(
        { message: 'Password reset successful' },
        HttpResponseMessage.OK,
      );
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        throw new BadRequestException('Invalid or expired reset token');
      }
      throw error;
    }
  }
}
