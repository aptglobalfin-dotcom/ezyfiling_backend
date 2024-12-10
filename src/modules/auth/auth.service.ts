import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import * as bcrypt from 'bcrypt';

import { UserService } from '../user/user.service';
import { getSuccessResponse } from '../../utils/response/success.response';
import { HttpResponseMessage } from '../../common/enums/http-response-message';
import { SignUpDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { RedisService } from '../../services/redis/redis.service';
import { IVerificationTokenPayload } from './interfaces/verfication-token';
import { IPasswordResetPayload } from './interfaces/password-reset-token';
// import { generateSixDigitOtp } from 'src/utils/otp/otp';
@Injectable()
export class AuthService {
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

  async verifyGoogleToken(code: string) {
    try {
      // Get tokens from Google using the authorization code
      const { tokens } = await this.googleClient.getToken(code);

      // Get user info from the ID token
      const ticket = await this.googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: this.googleClientId,
      });

      const payload: TokenPayload = ticket.getPayload();
      if (!payload) {
        throw new UnauthorizedException('Invalid token payload');
      }

      // // Mock Google payload for development
      // const payload: TokenPayload | any = {
      //   email: 'user1@example.com',
      //   given_name: 'John',
      //   family_name: 'Doe',
      //   picture: 'https://example.com/profile.jpg',
      //   sub: '12345678901234567890', // Google's unique identifier
      //   email_verified: true,
      //   locale: 'en',
      // };

      console.log('payload :>> ', payload);

      // Find or create user in database
      const user = await this.userService.findOrCreateGoogleUser({
        email: payload.email,
        firstName: payload.given_name,
        lastName: payload.family_name,
        picture: payload.picture,
        googleId: payload.sub,
      });

      // console.log('User:', user);
      // const user: any = {
      //   _id: '674d9fedea947834ace0c1c8',
      //   email: 'vinayk180323@gmail.com',
      //   createdAt: new Date('2024-12-02T11:54:21.402Z'),
      //   updatedAt: new Date('2024-12-02T11:54:21.402Z'),
      //   version: 0,
      // };
      console.log('user id :>> ', user._id);
      console.log('user :>> ', user);

      // Generate application tokens
      const appTokens = await this.generateTokens(
        user?._id as string,
        user.email,
      );

      return getSuccessResponse(
        {
          user: {
            email: user.email,
          },
          ...appTokens,
        },
        HttpResponseMessage.OK,
      );
    } catch (error) {
      console.error('Google auth error:', error);
      throw new UnauthorizedException('Failed to authenticate with Google');
    }
  }

  private async generateTokens(userId: string, email: string) {
    console.log('userId:', userId);
    console.log('email:', email);
    console.log('this.jwtSecret:', this.jwtSecret);
    console.log('this.jwtExpiresIn:', this.jwtExpiresIn);
    console.log('this.jwtRefreshSecret:', this.jwtRefreshSecret);
    console.log('this.jwtRefreshExpiresIn:', this.jwtRefreshExpiresIn);
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.jwtSecret,
          expiresIn: this.jwtExpiresIn,
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.jwtRefreshSecret,
          expiresIn: this.jwtRefreshExpiresIn,
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  async sendOtp(email: string) {
    // const otp = generateSixDigitOtp();
    const otp = '123456';
    await this.redisService.setOtp(email, otp);

    // Here implement your email sending logic
    // For example using nodemailer or any email service

    return getSuccessResponse(
      { message: 'OTP sent successfully' },
      HttpResponseMessage.OK,
    );
  }

  async verifyOtp(email: string, otp: string) {
    try {
      const storedOtp = await this.redisService.getOtp(email);
      console.log('Stored OTP:', storedOtp);

      // Check if OTP has expired
      if (storedOtp === null) {
        throw new BadRequestException('OTP has expired');
      }

      // Check if OTP matches
      if (storedOtp !== otp) {
        throw new BadRequestException('Invalid OTP');
      }

      // Delete OTP from Redis
      await this.redisService.deleteOtp(email);
      console.log('OTP deleted from Redis');

      // Generate verification token
      const verificationToken = await this.jwtService.signAsync(
        { email, verified: true },
        { expiresIn: '15m', secret: this.jwtSecret },
      );

      return getSuccessResponse({ verificationToken }, HttpResponseMessage.OK);
    } catch (error) {
      console.error('Error verifying OTP:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'An unexpected error occurred while verifying OTP',
      );
    }
  }

  async signUp(signUpDto: SignUpDto, verificationToken: string) {
    try {
      // Verify the verification token
      if (!verificationToken) {
        throw new BadRequestException('Verification token is required');
      }
      const payload: IVerificationTokenPayload =
        await this.jwtService.verifyAsync(verificationToken, {
          secret: this.jwtSecret,
        });
      console.log('payload :>> ', payload);
      if (!payload.verified) {
        throw new BadRequestException('Invalid verification token');
      }

      const hashedPassword = await bcrypt.hash(signUpDto.password, 10);
      const user = await this.userService.create({
        ...signUpDto,
        email: payload.email,
        password: hashedPassword,
        isEmailVerified: true,
      });

      return getSuccessResponse(user, HttpResponseMessage.CREATED);
    } catch (error) {
      console.error('Error signing up:', error);
      if (error.name === 'TokenExpiredError') {
        throw new BadRequestException('Verification token has expired');
      }
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.userService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user._id.toString(), user.email);
    await this.userService.updateRefreshToken(
      user._id.toString(),
      tokens.refreshToken,
    );
    return getSuccessResponse(tokens, HttpResponseMessage.OK);
  }

  async refreshToken(refreshToken: string) {
    const user = await this.userService.findByRefreshToken(refreshToken);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(user._id.toString(), user.email);
    // await this.userService.updateRefreshToken(
    //   user._id.toString(),
    //   tokens.refreshToken,
    // );
    return getSuccessResponse(
      { accessToken: tokens.accessToken },
      HttpResponseMessage.OK,
    );
  }

  async forgotPassword(email: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // const otp = generateSixDigitOtp();
    const otp = '123456';
    await this.redisService.setOtp(email, otp);

    // Here implement your email sending logic
    // await this.emailService.sendOtp(email, otp);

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
