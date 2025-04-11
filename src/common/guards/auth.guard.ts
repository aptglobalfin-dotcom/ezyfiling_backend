import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

import { AuthMessages } from '../constants/guard-messages';
import { NetworkAuthorizationException } from '../exceptions/network-authorization';
import { TokenType } from '../enums/token.enum';

// This guard is responsible for protecting routes by ensuring that only authenticated users can access them.
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  private userAccessTokenSecret: string;
  private orgAccessTokenSecret: string;

  constructor(
    private jwtService: JwtService,
    configService: ConfigService,
    private reflector: Reflector,
  ) {
    this.userAccessTokenSecret = configService.get('jwtAccessTokenSecret');
    this.orgAccessTokenSecret = configService.get('adminJwtAccessTokenSecret');
  }

  // Determines whether a request can be activated based on the presence of a valid JWT token.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Checks if the route is marked as public, allowing unauthenticated access.
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new BadRequestException(AuthMessages.TokenMissing);
    }

    try {
      // Decode the token to check the tokenType
      const decodedToken = this.jwtService.decode(token);
      if (!decodedToken || typeof decodedToken !== 'object') {
        throw new BadRequestException(AuthMessages.InvalidToken);
      }

      const { tokenType } = decodedToken as { tokenType: TokenType };
      const secretKey =
        tokenType === TokenType.USER
          ? this.userAccessTokenSecret
          : this.orgAccessTokenSecret;
      // Verify the token based on the tokenType
      const payload = await this.jwtService.verifyAsync(token, {
        secret: secretKey,
      });
      // this.logger.log('payload :>> ', payload);
      // Attaches the payload to the request object for use in route handlers.
      request['user'] = payload;
    } catch (error) {
      this.logger.error('Token verification failed:', error);
      throw new NetworkAuthorizationException(AuthMessages.TokenExpired);
    }

    return true;
  }

  // Extracts the JWT token from the Authorization header of the request.
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
