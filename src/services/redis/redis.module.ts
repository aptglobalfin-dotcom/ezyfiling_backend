import { Global, Module, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RedisConfigService } from '../../config/redis/redis.config';
import Redis from 'ioredis';

@Global()
@Module({
  providers: [
    RedisConfigService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: async (redisConfigService: RedisConfigService) => {
        const logger = new Logger('RedisModule');
        logger.debug('Initializing Redis connection...');

        const client = new Redis(redisConfigService.createRedisOptions());

        return new Promise((resolve, reject) => {
          client.on('connect', () => {
            logger.debug(
              `Redis connected at ${client.options.host}:${client.options.port}`,
            );
            resolve(client);
          });

          client.on('ready', () => {
            logger.debug('Redis client is ready');
          });

          client.on('error', (error) => {
            logger.error('Redis connection error:', error);
            reject(error);
          });

          client.on('close', () => {
            logger.debug('Redis connection closed');
          });

          client.on('reconnecting', () => {
            logger.debug('Redis attempting to reconnect...');
          });

          client.on('end', () => {
            logger.debug('Redis connection ended');
          });
        });
      },
      inject: [RedisConfigService],
    },
    RedisService,
  ],
  exports: [RedisService],
})
export class RedisModule {}
