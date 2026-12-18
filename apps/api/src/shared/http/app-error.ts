import { HttpStatus } from '@nestjs/common';
import { ApiErrorCode } from '@buyz/contracts';

export class AppError extends Error {
  constructor(
    public readonly statusCode: HttpStatus,
    public readonly code: ApiErrorCode,
    message: string,
    public readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'AppError';
  }
}
