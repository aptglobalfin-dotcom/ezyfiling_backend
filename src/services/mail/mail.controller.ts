import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { MailService } from './mail.service';
import { Public } from '../../common/decorators/public.decorator';
import { SkipEncryption } from '../../common/decorators/skip-encryption.decorator';

@Public()
@SkipEncryption()
@Controller({
  path: 'mail-preview',
  version: '1',
})
export class MailPreviewController {
  constructor(private readonly mailService: MailService) {}

  @Get('otp-template')
  async previewOtpTemplate(@Res() res: Response) {
    const html = await this.mailService['renderTemplate']('otp-verification', {
      otp: '123456',
    });
    res.send(html);
  }

  @Get('reset-template')
  async previewResetTemplate(@Res() res: Response) {
    const html = await this.mailService['renderTemplate']('reset-password', {
      otp: '123456',
    });
    res.send(html);
  }
}
