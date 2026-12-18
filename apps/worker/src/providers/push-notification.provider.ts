export interface PushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushReceipt {
  token: string;
  ok: boolean;
  invalidToken?: boolean;
  errorMessage?: string;
}

export const PUSH_NOTIFICATION_PROVIDER = Symbol('PUSH_NOTIFICATION_PROVIDER');

export interface IPushNotificationProvider {
  sendBatch(messages: PushMessage[]): Promise<PushReceipt[]>;
}
