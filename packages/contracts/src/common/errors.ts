import { z } from 'zod';

export const ApiErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'GROUP_MEMBERSHIP_REQUIRED',
  'CREATOR_ROLE_REQUIRED',
  'INVALID_CREDENTIALS',
  'EMAIL_ALREADY_IN_USE',
  'INVALID_INVITE_CODE',
  'PERIOD_ALREADY_CLOSED',
  'VERSION_CONFLICT',
  'INTERNAL_SERVER_ERROR',
]);

export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: ApiErrorCodeSchema,
    message: z.string(),
    details: z.record(z.unknown()).default({}),
  }),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;
