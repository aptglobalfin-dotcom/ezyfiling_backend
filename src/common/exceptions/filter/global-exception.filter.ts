import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Response } from 'express';
import { EncryptionService } from '../../../services/encryption/encryption.service';

@Injectable()
@Catch()
export class EncryptionExceptionFilter implements ExceptionFilter {
  constructor(private readonly encryptionService: EncryptionService) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let errorResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : {
            message: exception.message || 'Internal server error',
            error: exception.name || 'Error',
          };

    if (typeof errorResponse === 'string') {
      errorResponse = { message: errorResponse };
    }

    const encryptedResponse = {
      encrypted: this.encryptionService.encrypt({
        statusCode: status,
        ...errorResponse,
      }),
    };

    response.status(status).json(encryptedResponse);
  }
}
