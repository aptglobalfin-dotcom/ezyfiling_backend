import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly otpTtl: number;
  private readonly defaultTtl: number;
  private readonly logger = new Logger(RedisService.name);

  constructor(
    @Inject('REDIS_CLIENT') private redisClient: Redis,
    private readonly configService: ConfigService,
  ) {
    // Logger for debugging
    this.logger = new Logger(RedisService.name);

    // Set the default TTL for OTPs
    this.otpTtl = Number(this.configService.get<string>('otpTtl'));

    this.defaultTtl = Number(this.configService.get<string>('defaultTtl'));
  }

  async setOtp(email: string, otp: string, expirySeconds: number = 300) {
    this.logger.debug(
      `Setting OTP for email: ${email}, OTP: ${otp}, Expiry: ${expirySeconds} seconds`,
    );
    await this.redisClient.set(`otp:${email}`, otp, 'EX', expirySeconds);
    this.logger.debug(`OTP set successfully for email: ${email}`);
  }

  async getOtp(email: string): Promise<string | null> {
    this.logger.debug(`Getting OTP for email: ${email}`);
    const otp = await this.redisClient.get(`otp:${email}`);
    this.logger.debug(
      `OTP retrieved for email: ${email} - ${otp || 'Not found'}`,
    );
    return otp;
  }

  async deleteOtp(email: string) {
    this.logger.debug(`Deleting OTP for email: ${email}`);
    await this.redisClient.del(`otp:${email}`);
    this.logger.debug(`OTP deleted successfully for email: ${email}`);
  }
}
