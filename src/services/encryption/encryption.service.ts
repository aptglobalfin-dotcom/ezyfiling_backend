import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly aesKey: Buffer;

  constructor(private configService: ConfigService) {
    const keyString = this.configService.get<string>('aesKey');
    // this.logger.log('AES Key:', keyString);
    // Create a fixed-length key using SHA256
    this.aesKey = crypto.createHash('sha256').update(keyString).digest();
  }

  encrypt(data: any): string {
    if (data === undefined || data === null) {
      throw new BadRequestException(
        'Data to encrypt cannot be null or undefined',
      );
    }
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', this.aesKey, iv);

    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'base64');
    encrypted += cipher.final('base64');

    const payload = {
      data: encrypted,
      iv: iv.toString('base64'),
    };

    return Buffer.from(JSON.stringify(payload)).toString('base64');
  }

  decrypt(encryptedString: string): any {
    try {
      const encryptedPayload = JSON.parse(
        Buffer.from(encryptedString, 'base64').toString(),
      );

      const decipher = crypto.createDecipheriv(
        'aes-256-cbc',
        this.aesKey,
        Buffer.from(encryptedPayload.iv, 'base64'),
      );

      let decrypted = decipher.update(encryptedPayload.data, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (error) {
      this.logger.error('Decryption failed:', error);
      throw new BadRequestException('Invalid encrypted data');
    }
  }
}
