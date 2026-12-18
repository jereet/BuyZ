import { describe, expect, it } from 'vitest';
import { formatCents } from './format-money';

describe('formatCents', () => {
  it('formatea montos enteros en pesos sin decimales innecesarios', () => {
    expect(formatCents(0)).toBe('$0');
    expect(formatCents(620000)).toBe('$6.200');
    expect(formatCents(1240000)).toBe('$12.400');
  });

  it('conserva centavos exactos con coma decimal', () => {
    expect(formatCents(1240050)).toBe('$12.400,50');
    expect(formatCents(99)).toBe('$0,99');
  });

  it('muestra signos correctamente para saldos a favor y deudas', () => {
    expect(formatCents(1240000, { showSign: true })).toBe('+$12.400');
    expect(formatCents(-820000, { showSign: true })).toBe('-$8.200');
    expect(formatCents(0, { showSign: true })).toBe('$0');
  });
});
