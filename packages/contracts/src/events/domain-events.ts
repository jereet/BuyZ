export const DOMAIN_EVENTS = {
  GROUP_JOIN_REQUESTED: 'group.join_requested',
  GROUP_MEMBER_RESOLVED: 'group.member_resolved',
  SHOPPING_ITEM_ADDED: 'shopping.item_added',
  SHOPPING_ITEM_UPDATED: 'shopping.item_updated',
  SHOPPING_ITEM_DELETED: 'shopping.item_deleted',
  SHOPPING_ITEMS_PURCHASED: 'shopping.items_purchased',
  SHOPPING_ITEM_PURCHASED_WITH_PRICE: 'shopping.item_purchased_with_price',
  COORDINATION_SHOPPING_STARTED: 'coordination.shopping_started',
  COORDINATION_SHOPPING_ENDED: 'coordination.shopping_ended',
  COORDINATION_ITEM_ASSIGNED: 'coordination.item_assigned',
  EXPENSE_CHANGED: 'expense.changed',
  SETTLEMENT_PERIOD_CLOSED: 'settlement.period_closed',
  SETTLEMENT_TRANSFER_UPDATED: 'settlement.transfer_updated',
} as const;

export type DomainEventName = (typeof DOMAIN_EVENTS)[keyof typeof DOMAIN_EVENTS];

export interface DomainEventPayloadMap {
  [DOMAIN_EVENTS.GROUP_JOIN_REQUESTED]: {
    groupId: string;
    groupName: string;
    creatorUserId: string;
    requesterUserId: string;
    requesterName: string;
    memberId: string;
  };
  [DOMAIN_EVENTS.GROUP_MEMBER_RESOLVED]: {
    groupId: string;
    userId: string;
    decision: 'APPROVED' | 'REJECTED';
  };
  [DOMAIN_EVENTS.SHOPPING_ITEM_ADDED]: {
    groupId: string;
    itemId: string;
    itemName: string;
    categoryId: string | null;
    categoryName: string | null;
    storeAisleName: string | null;
    addedByUserId: string;
    addedByName: string;
    occurredAt: string;
  };
  [DOMAIN_EVENTS.SHOPPING_ITEM_UPDATED]: {
    groupId: string;
    itemId: string;
    version: number;
    updatedByUserId: string;
  };
  [DOMAIN_EVENTS.SHOPPING_ITEM_DELETED]: {
    groupId: string;
    itemId: string;
    deletedByUserId: string;
  };
  [DOMAIN_EVENTS.SHOPPING_ITEMS_PURCHASED]: {
    groupId: string;
    itemIds: string[];
    purchasedByUserId: string;
    purchasedAt: string;
  };
  [DOMAIN_EVENTS.SHOPPING_ITEM_PURCHASED_WITH_PRICE]: {
    groupId: string;
    expenseId: string;
    storeAisleId: string | null;
    purchasedAt: string;
    items: Array<{
      itemId?: string;
      name: string;
      barcode?: string;
      quantity: number;
      unit?: string;
      priceCents: number;
    }>;
  };
  [DOMAIN_EVENTS.COORDINATION_SHOPPING_STARTED]: {
    groupId: string;
    groupName: string;
    userId: string;
    userName: string;
    storeAisleId?: string;
    storeAisleName?: string;
    startedAt: string;
  };
  [DOMAIN_EVENTS.COORDINATION_SHOPPING_ENDED]: {
    groupId: string;
    userId: string;
    endedAt: string;
  };
  [DOMAIN_EVENTS.COORDINATION_ITEM_ASSIGNED]: {
    groupId: string;
    itemId: string;
    assignedToUserId: string | null;
    assignedToName: string | null;
  };
  [DOMAIN_EVENTS.EXPENSE_CHANGED]: {
    groupId: string;
    expenseId: string;
    action: 'CREATED' | 'UPDATED' | 'DELETED';
  };
  [DOMAIN_EVENTS.SETTLEMENT_PERIOD_CLOSED]: {
    groupId: string;
    groupName: string;
    periodId: string;
    periodLabel: string;
    closedByUserId: string;
    closedByName: string;
  };
  [DOMAIN_EVENTS.SETTLEMENT_TRANSFER_UPDATED]: {
    groupId: string;
    periodId: string;
    transferId: string;
    fromUserId: string;
    toUserId: string;
    amountCents: number;
    status: 'SENT' | 'CONFIRMED';
  };
}
