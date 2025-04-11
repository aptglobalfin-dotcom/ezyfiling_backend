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

  async setOtp(key: string, otp: string, expirySeconds: number = 300) {
    this.logger.debug(
      `Setting OTP for key: ${key}, OTP: ${otp}, Expiry: ${expirySeconds} seconds`,
    );
    await this.redisClient.set(`otp:${key}`, otp, 'EX', expirySeconds);
    this.logger.debug(`OTP set successfully for key: ${key}`);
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

  async get(key: string): Promise<string | null> {
    try {
      const value = await this.redisClient.get(key);
      return value;
    } catch (error) {
      this.logger.error(`Error getting key ${key}:`, error);
      throw error;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl) {
        await this.redisClient.set(key, value, 'EX', ttl);
      } else {
        await this.redisClient.set(key, value);
      }
    } catch (error) {
      this.logger.error(`Error setting key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Track user creation in Redis using a sorted set.
   * @param userId - The ID of the user.
   */
  async trackUserCreation(userId: string): Promise<void> {
    try {
      await this.redisClient.zadd('users:created', Date.now(), userId);
      this.logger.debug(`User ${userId} tracked in Redis`);
    } catch (error) {
      this.logger.error(`Error tracking user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Get users created before a specific timestamp.
   * @param timestamp - The timestamp to check against.
   * @returns Array of user IDs.
   */
  async getUsersCreatedBefore(timestamp: number): Promise<string[]> {
    try {
      const users = await this.redisClient.zrangebyscore(
        'users:created',
        0,
        timestamp,
      );
      this.logger.debug(`Retrieved users created before ${timestamp}`);
      return users;
    } catch (error) {
      this.logger.error(
        `Error retrieving users created before ${timestamp}:`,
        error,
      );
      throw error;
    }
  }

  /**
   * Remove a user from the tracking sorted set.
   * @param userId - The ID of the user.
   */
  async removeUserFromTracking(userId: string): Promise<void> {
    try {
      await this.redisClient.zrem('users:created', userId);
      this.logger.debug(`User ${userId} removed from tracking`);
    } catch (error) {
      this.logger.error(`Error removing user ${userId} from tracking:`, error);
      throw error;
    }
  }
}
