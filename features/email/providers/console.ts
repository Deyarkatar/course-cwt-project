import { randomBytes } from 'node:crypto';

import type { EmailDeliveryResult, EmailProvider, OutboundEmailMessage } from '@/features/email/types';

function redactRecoveryTokens(value: string): string {
  return value
    .replace(/([?&](?:token|code)=)([^&\s<"]+)/gi, '$1[redacted]')
    .replace(/(verification-token:|reset-token:)([^\s<"]+)/gi, '$1[redacted]');
}

function redactMessage(message: OutboundEmailMessage): OutboundEmailMessage {
  return {
    ...message,
    text: redactRecoveryTokens(message.text),
    html: message.html ? redactRecoveryTokens(message.html) : undefined
  };
}

export function createConsoleEmailProvider(): EmailProvider {
  return {
    async send(message: OutboundEmailMessage): Promise<EmailDeliveryResult> {
      const preview = redactMessage(message);

      console.info('Email preview', {
        provider: 'console',
        to: preview.to,
        from: preview.from,
        subject: preview.subject,
        replyTo: preview.replyTo,
        text: preview.text,
        html: preview.html ?? null
      });

      return {
        providerCode: 'console',
        messageId: `console-${randomBytes(8).toString('hex')}`
      };
    }
  };
}