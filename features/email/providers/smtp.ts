import nodemailer from 'nodemailer';

import type { EmailDeliveryResult, EmailProvider, OutboundEmailMessage } from '@/features/email/types';

export interface SmtpEmailProviderConfig {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  password?: string;
}

export function createSmtpEmailProvider(config: SmtpEmailProviderConfig): EmailProvider {
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user && config.password ? { user: config.user, pass: config.password } : undefined
  });

  return {
    async send(message: OutboundEmailMessage): Promise<EmailDeliveryResult> {
      const result = await transport.sendMail({
        from: message.from,
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
        replyTo: message.replyTo
      });

      return {
        providerCode: 'smtp',
        messageId: result.messageId
      };
    }
  };
}