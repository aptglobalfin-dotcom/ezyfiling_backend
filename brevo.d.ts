declare module '@getbrevo/brevo' {
    export const ApiClient: {
      instance: {
        authentications: {
          'api-key': {
            apiKey: string;
          };
        };
      };
    };
    
    export class TransactionalEmailsApi {
      sendTransacEmail(email: SendSmtpEmail): Promise<any>;
    }
    
    export class SendSmtpEmail {
      sender: { name: string; email: string };
      to: Array<{ email: string; name?: string }>;
      subject: string;
      htmlContent: string;
      textContent?: string;
      replyTo?: { email: string; name?: string };
      headers?: Record<string, string>;
      params?: Record<string, any>;
    }
  }
  