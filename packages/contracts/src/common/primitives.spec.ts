import { describe, expect, it } from 'vitest';
import { ApiErrorResponseSchema } from './errors';
import { CentsSchema, PositiveCentsSchema, UrgencyLevelSchema } from './primitives';

describe('Contratos base comunes', () => {
  it('acepta montos enteros en centavos y rechaza punto flotante o negativos', () => {
    expect(CentsSchema.parse(0)).toBe(0);
    expect(CentsSchema.parse(1240050)).toBe(1240050);
    expect(() => CentsSchema.parse(12.5)).toThrow();
    expect(() => CentsSchema.parse(-100)).toThrow();
    expect(() => PositiveCentsSchema.parse(0)).toThrow();
  });

  it('valida los niveles de urgencia definidos en la especificación', () => {
    expect(UrgencyLevelSchema.parse('NORMAL')).toBe('NORMAL');
    expect(UrgencyLevelSchema.parse('URGENT')).toBe('URGENT');
    expect(UrgencyLevelSchema.parse('OFFER_ONLY')).toBe('OFFER_ONLY');
    expect(() => UrgencyLevelSchema.parse('HIGH')).toThrow();
  });

  it('valida el formato estándar de error de la API', () => {
    const parsed = ApiErrorResponseSchema.parse({
      error: {
        code: 'GROUP_MEMBERSHIP_REQUIRED',
        message: 'No pertenecés como miembro activo a este grupo.',
      },
    });
    expect(parsed.error.details).toEqual({});
  });
});
