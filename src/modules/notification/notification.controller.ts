import { Controller, Get } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { ExtractUserId } from '../../common/decorators/extract-userid';
@Controller({
  version: '1',
  path: 'notifications'
})
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  
  @Get('unseen-messages')
  async getUnseenMessages(@ExtractUserId() userId: string) {
    return this.notificationService.getUnseenMessages(userId);
  }
}
