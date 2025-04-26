import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { OrgLoginDto } from '../dto/org-login.dto';
import { OrganizationUser } from '../schemas/organization-user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { OrgLoginLog } from '../schemas/org-login-log.schema';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';
import { MailService } from '../../../services/mail/mail.service';
import { IAuthTokenPayload } from '../../../common/interfaces/token.payload.interface';
import { TokenType } from '../../../common/enums/token.enum';

@Injectable()
export class OrganizationAuthService {
  private readonly logger = new Logger(OrganizationAuthService.name);
  private readonly jwtSecret: string;
  private readonly jwtExpiresIn: string;
  private readonly jwtRefreshSecret: string;
  private readonly jwtRefreshExpiresIn: string;

  constructor(
    @InjectModel(OrganizationUser.name)
    private readonly orgUserModel: Model<OrganizationUser>,
    @InjectModel(OrgLoginLog.name)
    private readonly orgLoginLogModel: Model<OrgLoginLog>,
    private readonly mailService: MailService,

    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.get('ADMIN_JWT_ACCESS_TOKEN_SECRET');
    this.jwtExpiresIn = this.configService.get(
      'ADMIN_JWT_ACCESS_TOKEN_EXPIRES_IN',
    );
    this.jwtRefreshSecret = this.configService.get(
      'ADMIN_JWT_REFRESH_TOKEN_SECRET',
    );
    this.jwtRefreshExpiresIn = this.configService.get(
      'ADMIN_JWT_REFRESH_TOKEN_SECRET_EXPIRES_IN',
    );
  }

  async login(loginDto: OrgLoginDto) {
    const user = await this.orgUserModel
      .findOne({ email: loginDto.email })
      .populate('role')
      .populate('designation')
      .populate({
        path: 'reportingManager',
        select: '-password -refreshToken',
        populate: [
          {
            path: 'role',
            model: 'Role',
          },
          {
            path: 'designation',
            model: 'Designation',
          },
          {
            path: 'profileImage',
            model: 'Attachment',
          },
          {
            path: 'countries',
            model: 'Country',
            select: 'name code identifier',
          },
          {
            path: 'service',
            model: 'Service',
            select: 'name',
          },
        ],
      })
      .populate({
        path: 'countries',
        model: 'Country',
        select: 'name',
      });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check inactive user validation first
    if (!user.isActive && (user.role as any).name !== 'Super Admin') {
      throw new UnauthorizedException('User is inactive');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // if (!user.isActive) {
    //   throw new UnauthorizedException('User is inactive');
    // }

    const tokens = await this.generateTokens(user.id.toString());

    // Update user with new refresh token
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    // Create login log
    await this.createLoginLog({
      userId: user.id,
      ipAddress: loginDto.ipAddress,
      userAgent: loginDto.userAgent,
      deviceType: loginDto.deviceType,
      browser: loginDto.browser,
      location: loginDto.location,
    });

    const userResponse: any = { ...user.toObject() };

    // Handle reportingManager
    if (userResponse.reportingManager) {
      userResponse.reportingManagerData = userResponse.reportingManager;
      userResponse.reportingManager = userResponse.reportingManager._id;
    }
    delete userResponse.password;

    return getSuccessResponse(
      {
        user: userResponse,
        tokens: tokens,
      },
      HttpResponseMessage.OK,
    );
  }

  async refreshToken(refreshToken: string) {
    try {
      // Verify the refresh token
      const payload: IAuthTokenPayload = await this.jwtService.verifyAsync(
        refreshToken,
        {
          secret: this.jwtRefreshSecret,
        },
      );

      const user = await this.orgUserModel.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens(user.id);
      tokens.refreshToken = refreshToken;
      return getSuccessResponse(tokens, HttpResponseMessage.OK);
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

  private async generateTokens(userId: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, tokenType: TokenType.ADMIN } as IAuthTokenPayload,

        {
          secret: this.jwtSecret,
          expiresIn: this.jwtExpiresIn,
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, tokenType: TokenType.ADMIN } as IAuthTokenPayload,

        {
          secret: this.jwtRefreshSecret,
          expiresIn: this.jwtRefreshExpiresIn,
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private async createLoginLog(logData: {
    userId: Types.ObjectId;
    ipAddress?: string;
    userAgent?: string;
    deviceType?: string;
    browser?: string;
    location?: {
      latitude: string;
      longitude: string;
    };
  }) {
    return await this.orgLoginLogModel.create(logData);
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.orgUserModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    // Update user with new refresh token
    await this.orgUserModel.findByIdAndUpdate(user.id, {
      refreshToken: refreshToken,
    });
  }
  async forgotPassword(
    email: string,
    newPassword: string,
    hashedPassword: string,
  ) {
    const user = await this.orgUserModel.findOne({ email });

    if (!user) {
      throw new UnauthorizedException('Invalid email address');
    }

    // Update user's password in database
    user.password = hashedPassword;
    await user.save();

    // Send email with new password
    this.mailService.sendForgotPasswordEmail(
      email,
      user.name,
      email,
      newPassword,
    );

    return getSuccessResponse(
      { message: 'New password has been sent to your email' },
      HttpResponseMessage.OK,
    );
  }

  async resetPassword(userId: string, hashedPassword: string) {
    const user = await this.orgUserModel.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    user.password = hashedPassword;
    await user.save();

    return getSuccessResponse(
      { message: 'Password updated successfully' },
      HttpResponseMessage.OK,
    );
  }
}
