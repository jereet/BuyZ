export const QUEUE_NAMES = {
  NOTIFICATIONS_IMMEDIATE: 'notifications-immediate',
  NOTIFICATIONS_BATCHED: 'notifications-batched',
  CAPTURE_PACKAGE_VISION: 'capture-package-vision',
  CAPTURE_RECEIPT_OCR: 'capture-receipt-ocr',
  CAPTURE_VOICE_NLP: 'capture-voice-nlp',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

export interface ImmediateNotificationJob {
  kind:
    | 'JOIN_REQUEST'
    | 'JOIN_RESOLVED'
    | 'SHOPPING_MODE_STARTED'
    | 'PERIOD_CLOSED'
    | 'TRANSFER_STATUS_CHANGED';
  groupId: string;
  recipientUserIds: string[];
  title: string;
  body: string;
  data: Record<string, string>;
}

export interface BatchedItemsNotificationJob {
  groupId: string;
  groupName: string;
  actorUserId: string;
  actorName: string;
}

export interface QueueJobPayloadMap {
  [QUEUE_NAMES.NOTIFICATIONS_IMMEDIATE]: ImmediateNotificationJob;
  [QUEUE_NAMES.NOTIFICATIONS_BATCHED]: BatchedItemsNotificationJob;
  [QUEUE_NAMES.CAPTURE_PACKAGE_VISION]: {
    captureJobId: string;
    groupId: string;
    mediaKey: string;
    availableCategories: string[];
  };
  [QUEUE_NAMES.CAPTURE_RECEIPT_OCR]: {
    captureJobId: string;
    groupId: string;
    mediaKey: string;
    availableStores: string[];
    availableCategories: string[];
    pendingItems: Array<{ id: string; name: string }>;
  };
  [QUEUE_NAMES.CAPTURE_VOICE_NLP]: {
    captureJobId: string;
    groupId: string;
    mediaKey: string;
    availableCategories: string[];
    availableStores: string[];
  };
}
