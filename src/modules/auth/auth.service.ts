import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client, TokenPayload } from 'google-auth-library';

import { UserService } from '../user/user.service';
import { getSuccessResponse } from '../../utils/response/success.response';
import { HttpResponseMessage } from '../../common/enums/http-response-message';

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
      // // Get tokens from Google using the authorization code
      // const { tokens } = await this.googleClient.getToken(code);

      // // Get user info from the ID token
      // const ticket = await this.googleClient.verifyIdToken({
      //   idToken: tokens.id_token,
      //   audience: this.googleClientId,
      // });

      // const payload = ticket.getPayload();
      // if (!payload) {
      //   throw new UnauthorizedException('Invalid token payload');
      // }

      // Mock Google payload for development
      const payload: TokenPayload | any = {
        email: 'user1@example.com',
        given_name: 'John',
        family_name: 'Doe',
        picture: 'https://example.com/profile.jpg',
        sub: '12345678901234567890', // Google's unique identifier
        email_verified: true,
        locale: 'en',
      };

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
      const appTokens = await this.getTokens(user?._id as string, user.email);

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

  private async getTokens(userId: string, email: string) {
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
}
