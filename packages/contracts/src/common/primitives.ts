import { z } from 'zod';

export const UuidSchema = z.string().uuid();

/**
 * Monto en centavos enteros (sin punto flotante), alineado a BIGINT en PostgreSQL.
 */
export const CentsSchema = z.number().int().nonnegative();
export const PositiveCentsSchema = z.number().int().positive();

export const IsoTimestampSchema = z.string().datetime({ offset: true });

export const DevicePlatformSchema = z.enum(['ios', 'android']);
export type DevicePlatform = z.infer<typeof DevicePlatformSchema>;

export const GroupRoleSchema = z.enum(['CREATOR', 'MEMBER']);
export type GroupRole = z.infer<typeof GroupRoleSchema>;

export const MemberStatusSchema = z.enum(['PENDING', 'ACTIVE', 'REJECTED', 'LEFT']);
export type MemberStatus = z.infer<typeof MemberStatusSchema>;

export const UrgencyLevelSchema = z.enum(['NORMAL', 'URGENT', 'OFFER_ONLY']);
export type UrgencyLevel = z.infer<typeof UrgencyLevelSchema>;

export const ShoppingItemStatusSchema = z.enum(['PENDING', 'PURCHASED']);
export type ShoppingItemStatus = z.infer<typeof ShoppingItemStatusSchema>;

export const ExpenseSplitTypeSchema = z.enum(['EQUAL', 'CUSTOM_EXCLUSION', 'PERSONAL']);
export type ExpenseSplitType = z.infer<typeof ExpenseSplitTypeSchema>;

export const PeriodStatusSchema = z.enum(['OPEN', 'CLOSED']);
export type PeriodStatus = z.infer<typeof PeriodStatusSchema>;

export const SettlementStatusSchema = z.enum(['PENDING', 'SENT', 'CONFIRMED']);
export type SettlementStatus = z.infer<typeof SettlementStatusSchema>;
