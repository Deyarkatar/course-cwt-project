export interface OutboundEmailMessage {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export interface EmailDeliveryResult {
  providerCode: string;
  messageId: string;
}

export interface EmailProvider {
  send(message: OutboundEmailMessage): Promise<EmailDeliveryResult>;
}