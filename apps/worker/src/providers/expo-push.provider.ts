import { Injectable, Logger } from '@nestjs/common';
import {
  IPushNotificationProvider,
  PushMessage,
  PushReceipt,
} from './push-notification.provider';

interface ExpoPushTicket {
  status: 'ok' | 'error';
  message?: string;
  details?: { error?: string };
}

interface ExpoPushResponse {
  data?: ExpoPushTicket[];
}

@Injectable()
export class ExpoPushProvider implements IPushNotificationProvider {
  private readonly logger = new Logger(ExpoPushProvider.name);
  private readonly endpoint = 'https://exp.host/--/api/v2/push/send';

  async sendBatch(messages: PushMessage[]): Promise<PushReceipt[]> {
    if (messages.length === 0) {
      return [];
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    const accessToken = process.env.EXPO_ACCESS_TOKEN;
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(messages),
    });

    if (!response.ok) {
      this.logger.error(`Error al enviar push a Expo: HTTP ${response.status}`);
      return messages.map((msg) => ({
        token: msg.to,
        ok: false,
        errorMessage: `HTTP ${response.status}`,
      }));
    }

    const json = (await response.json()) as ExpoPushResponse;
    const tickets = json.data ?? [];

    return messages.map((msg, index) => {
      const ticket = tickets[index];
      if (!ticket || ticket.status === 'ok') {
        return { token: msg.to, ok: true };
      }

      return {
        token: msg.to,
        ok: false,
        invalidToken: ticket.details?.error === 'DeviceNotRegistered',
        errorMessage: ticket.message ?? ticket.details?.error ?? 'Error desconocido',
      };
    });
  }
}
