import { HttpStatus } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { AppError } from './app-error';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  const schema = z.object({
    name: z.string().min(1),
    totalCents: z.number().int().nonnegative(),
  });

  it('devuelve los datos parseados cuando el payload es válido', () => {
    const pipe = new ZodValidationPipe(schema);
    expect(pipe.transform({ name: 'Leche', totalCents: 185000 })).toEqual({
      name: 'Leche',
      totalCents: 185000,
    });
  });

  it('lanza AppError 422 con detalle de issues cuando falla la validación', () => {
    const pipe = new ZodValidationPipe(schema);
    try {
      pipe.transform({ name: '', totalCents: 10.5 });
      expect.fail('Debería haber lanzado AppError');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      const appErr = err as AppError;
      expect(appErr.statusCode).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
      expect(appErr.code).toBe('VALIDATION_ERROR');
      expect(Array.isArray(appErr.details.issues)).toBe(true);
    }
  });
});
