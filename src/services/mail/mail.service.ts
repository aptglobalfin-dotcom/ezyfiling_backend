import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import SendGrid from '@sendgrid/mail';
import * as ejs from 'ejs';
import * as path from 'path';
import { promises as fs } from 'fs';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private sendGridFromMail: string;
  constructor(private readonly configService: ConfigService) {
    SendGrid.setApiKey(this.configService.get<string>('sendGridApiKey'));
    this.sendGridFromMail = this.configService.get<string>('sendGridFromEmail');
  }

  private async renderTemplate(templateName: string, data: any): Promise<any> {
    try {
      const templatePath = path.join(
        process.cwd(),
        'src/templates/emails',
        `${templateName}.ejs`,
      );
      const template = await fs.readFile(templatePath, 'utf-8');
      return ejs.render(template, data);
    } catch (error) {
      this.logger.error(
        `Failed to load email template: ${templateName}`,
        error,
      );
      throw new Error(`Email template ${templateName} could not be loaded`);
    }
  }

  async sendOtpEmail(to: string, otp: string) {
    const subject = 'Your OTP Verification Code';
    const htmlContent = await this.renderTemplate('otp-verification', { otp });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };
    // console.log('mail :>> ', mail);

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }

  async sendPasswordResetEmail(to: string, otp: string) {
    const subject = 'Password Reset Request';
    const htmlContent = await this.renderTemplate('reset-password', { otp });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };
    // console.log('mail :>> ', mail);

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }

  async sendForgotPasswordEmail(
    to: string,
    name: string,
    email: string,
    newPassword: string,
  ) {
    const subject = 'Password Reset Information';
    const htmlContent = await this.renderTemplate('forgot-password', {
      name,
      email,
      newPassword,
      date: new Date().toISOString(),
      supportEmail: 'ezyfilingtechnology@gmail.com',
      companyName: 'APT Global',
      websiteUrl: 'https://aptglobal.com',
    });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }

  async sendUserCredentials(
    to: string,
    name: string,
    email: string,
    password: string,
  ) {
    const subject = 'Your Login Credentials';
    const htmlContent = await this.renderTemplate('org-user-credentials', {
      name,
      email,
      password,
    });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }

  async sendPartnerStatusEmail(to: string, name: string, status: string) {
    const subject = `Your Partner Profile Has Been ${status}`;
    const htmlContent = await this.renderTemplate('partner-status-update', {
      name,
      status,
      dashboardUrl: 'https://partner.ezyfiling.com/dashboard',
    });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }

  async sendPartnerWelcomeEmail(to: string, name: string) {
    const subject =
      'Welcome to ezyfiling.com – Your Partner Account is Under Verification';
    const htmlContent = await this.renderTemplate('partner-welcome', {
      name,
      supportEmail: 'ezyfilingtechnology@gmail.com',
    });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }

  async sendTicketStatusUpdateEmail(
    to: string,
    assigneeName: string,
    ticketId: string,
    status: string,
  ) {
    const subject = `Ticket Status Updated – ${ticketId}`;
    const htmlContent = await this.renderTemplate('ticket-status-update', {
      assigneeName,
      ticketId,
      status,
      adminPanelUrl: 'https://admin.ezyfiling.com/tickets',
    });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
      throw error;
    }
  }
  async sendTicketAssignedEmail(
    to: string,
    assigneeName: string,
    ticketId: string,
    serviceName: string,
    userName: string,
    priority: string,
    status: string,
  ) {
    const subject = `New Ticket Assigned – ${ticketId}`;
    const htmlContent = await this.renderTemplate('ticket-assigned', {
      assigneeName,
      ticketId,
      serviceName,
      userName,
      priority,
      status,
      adminPanelUrl: 'https://admin.ezyfiling.com/tickets',
    });

    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html: htmlContent,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      console.log('Failed to send ticket assignment email:', error);
    }
  }
}
