import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { EncryptionService } from '../../services/encryption/encryption.service';
import { SKIP_ENCRYPTION_KEY } from '../decorators/skip-encryption.decorator';

@Injectable()
export class EncryptionInterceptor implements NestInterceptor {
  private readonly logger = new Logger(EncryptionInterceptor.name);
  constructor(
    private readonly encryptionService: EncryptionService,
    private reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const skipEncryption = this.reflector.getAllAndOverride<boolean>(
      SKIP_ENCRYPTION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (skipEncryption) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    // // Log request details
    // console.log('Headers:', request.headers);
    // console.log('Method:', request.method);
    // console.log('Raw Body:', request.rawBody);
    // console.log('Incoming encrypted body:', request.body);
    this.logger.debug('Processing encrypted request');

    // // Log raw request body
    // console.log('Raw request body:', request.rawBody?.toString());

    if (request.body?.encrypted) {
      const decryptedBody = this.encryptionService.decrypt(
        request.body.encrypted,
      );
      // console.log('Decrypted body:', decryptedBody);
      request.body = decryptedBody;
    }

    return next.handle().pipe(
      map((data) => {
        // console.log('Response data before encryption:', data);
        return {
          encrypted: this.encryptionService.encrypt(data),
        };
      }),
    );
  }
}
