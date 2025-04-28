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
    }
  }

  async sendUserCredentials(
    to: string,
    name: string,
    email: string,
    password: string,
    appUrl: string,
    services?: string[],
  ) {
    const subject =
      'Welcome to ezyfiling.com - Your Account is Successfully Created!';
    const htmlContent = await this.renderTemplate('org-user-credentials', {
      name,
      email,
      password,
      loginLink: appUrl,
      services: services || [],
      supportEmail: 'support@ezyfiling.com',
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
    }
  }

  async sendPartnerStatusEmail(to: string, name: string, status: string) {
    const subject = `Your Partner Profile Has Been ${status}`;
    const htmlContent = await this.renderTemplate('partner-status-update', {
      name,
      status,
      dashboardUrl: this.configService.get<string>('appAdminUrl'),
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
    }
  }

  async sendPartnerWelcomeEmail(to: string, name: string) {
    const subject =
      'Welcome to ezyfiling.com - Your Partner Account is Under Verification';
    const htmlContent = await this.renderTemplate('partner-welcome', {
      name,
      supportEmail: 'ezyfilingtechnology@gmail.com',
      webSiteUrl: this.configService.get<string>('appUrl'),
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
      adminPanelUrl: this.configService.get<string>('appAdminUrl'),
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
      adminPanelUrl: this.configService.get<string>('appAdminUrl'),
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

  async sendDocumentRejectionEmail(
    to: string,
    name: string,
    details: {
      serviceName: string;
      documentName: string;
      reason: string;
      uploadLink: string;
    },
  ) {
    const subject = `Action Required: Document Rejected for ${details.serviceName}`;
    const htmlContent = await this.renderTemplate('document-rejection', {
      name,
      ...details,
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
    }
  }
  async sendEmail({
    to,
    subject,
    html,
  }: {
    to: string | string[];
    subject: string;
    html: string;
  }) {
    const mail = {
      to,
      subject,
      from: this.sendGridFromMail,
      html,
    };

    try {
      const transport = await SendGrid.send(mail);
      return transport;
    } catch (error) {
      this.logger.error('SendGrid Error:', error);
    }
  }

  async sendServicePurchaseConfirmation(
    to: string,
    name: string,
    details: {
      serviceName: string;
      orderId: string;
      amount: number;
      dashboardLink: string;
      requiredDocuments?: string[];
    },
  ) {
    const subject = `Your ${details.serviceName} Order is Confirmed - ${details.orderId}`;
    const htmlContent = await this.renderTemplate(
      'service-purchase-confirmation',
      {
        name,
        ...details,
      },
    );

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
    }
  }
  async sendPaymentLinkEmail(
    to: string,
    name: string,
    details: {
      serviceName: string;
      orderId: string;
      amount: number;
      paymentLink: string;
    },
  ) {
    const subject = `Payment Link for Your ${details.serviceName} Request ${details.orderId}`;
    const htmlContent = await this.renderTemplate('payment-link', {
      name,
      ...details,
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
    }
  }

  async sendPaymentLinkAdminNotification(
    to: string,
    details: {
      ticketId: string;
      ticketNo: string;
      amount: number;
      userName: string;
      adminPanelLink: string;
    },
  ) {
    const subject = `Payment Link Generated for Ticket ${details.ticketNo}`;
    const htmlContent = await this.renderTemplate('payment-link-admin', {
      ...details,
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
    }
  }

  async sendReminderEmail(to: string, name: string, servicesLink: string) {
    const subject = 'Discover Our Services – Get Started with ezyfiling.com';
    const htmlContent = await this.renderTemplate('reminder', {
      name,
      servicesLink,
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
    }
  }

  async sendUserCreationNotification(
    to: string | string[],
    userName: string,
    userEmail: string,
    roleName: string,
  ) {
    const subject = `New User Created – ${userName}`;
    const htmlContent = await this.renderTemplate(
      'user-creation-notification',
      {
        userName,
        userEmail,
        roleName,
      },
    );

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
    }
  }

  async sendLeadReassignmentEmail(
    to: string,
    assigneeName: string,
    leadId: string,
    serviceName: string,
    userName: string,
    status: string,
    adminPanelUrl: string,
  ) {
    const subject = `New Ticket Assigned – ${leadId}`;
    const htmlContent = await this.renderTemplate('lead-reassignment', {
      assigneeName,
      leadId,
      serviceName,
      userName,
      status,
      adminPanelUrl,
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
    }
  }

  async sendLeadStatusUpdateEmail(
    to: string,
    assigneeName: string,
    leadId: string,
    status: string,
    adminPanelUrl: string,
  ) {
    const subject = `Ticket Status Updated – ${leadId}`;
    const htmlContent = await this.renderTemplate('lead-status-update', {
      assigneeName,
      leadId,
      status,
      adminPanelUrl,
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
    }
  }

  async sendUserUpdateNotification(
    to: string | string[],
    userName: string,
    updatedBy: string,
    updatedByEmail: string,
    changes: string[],
    additionalDetails: string[],
  ) {
    const subject = `User Profile Updated – ${userName}`;
    const htmlContent = await this.renderTemplate('user-update-notification', {
      userName,
      updatedBy,
      updatedByEmail,
      changes,
      additionalDetails,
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
    }
  }
  
  async sendUserWelcomeEmail(to: string, name: string, loginLink: string) {
    const subject =
      'Welcome to ezyfiling.com – Your Account is Successfully Created!';

    const htmlContent = await this.renderTemplate('user-welcome', {
      name,
      loginLink,
      supportEmail: 'support@ezyfiling.com',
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
    }
  }
}
