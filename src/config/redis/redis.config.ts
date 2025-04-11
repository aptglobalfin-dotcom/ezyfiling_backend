import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisOptions } from 'ioredis';

@Injectable()
export class RedisConfigService {
  constructor(private configService: ConfigService) {}

  createRedisOptions(): RedisOptions {
    return {
      host: this.configService.get('redisHost'),
      port: this.configService.get('redisPort'),
      retryStrategy: (times: number) => {
        if (times > 5) {
          throw new Error('Redis connection failed after 5 retries');
        }
        return Math.min(times * 1000, 3000);
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      connectTimeout: 10000,
    };
  }
}
