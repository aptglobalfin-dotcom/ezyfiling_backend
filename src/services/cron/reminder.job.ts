import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RedisService } from '../../services/redis/redis.service';
import { MailService } from '../../services/mail/mail.service';
import { UserService } from '../../modules/user/services/user.service';

@Injectable()
export class ReminderJob {
  private readonly logger = new Logger(ReminderJob.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly mailService: MailService,
    private readonly userService: UserService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async checkAndSendReminders() {
    try {
      this.logger.log('Cron job started');
      const twelveHoursAgo = Date.now() - 12 * 60 * 60 * 1000;

      // Get users created more than 12 hours ago
      const users =
        await this.redisService.getUsersCreatedBefore(twelveHoursAgo);
      this.logger.log(`Found ${users.length} users to process`);

      for (const userId of users) {
        // Check if the user has made any purchases
        const hasPurchased: any =
          await this.userService.hasUserPurchased(userId);

        if (!hasPurchased) {
          // Fetch user details from the database
          const user = await this.userService.findById(userId);

          if (user) {
            // Send reminder email
            await this.mailService.sendReminderEmail(
              user?.data?.user?.email,
              user?.data?.user?.fullName,
              `${this.configService.get('APP_URL')}/pricing`,
            );

            // Remove the user from Redis tracking
            await this.redisService.removeUserFromTracking(userId);

            this.logger.log(
              `Reminder email sent to ${user?.data?.user?.email}`,
            );
          }
        } else {
          // Remove the user from Redis tracking
          await this.redisService.removeUserFromTracking(userId);
        }
      }
    } catch (error) {
      this.logger.error('Error in cron job:', error);
    }
  }
}
