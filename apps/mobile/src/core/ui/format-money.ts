export interface FormatMoneyOptions {
  showSign?: boolean;
  currencySymbol?: string;
}

/**
 * Formatea montos en centavos enteros (sin punto flotante) con separador de miles
 * "." y decimales "," (ej. 1240000 -> "$12.400", 1240050 -> "$12.400,50").
 */
export function formatCents(
  cents: number,
  options: FormatMoneyOptions = {},
): string {
  const { showSign = false, currencySymbol = '$' } = options;
  const safeCents = Math.trunc(cents);
  const isNegative = safeCents < 0;
  const absCents = Math.abs(safeCents);

  const whole = Math.floor(absCents / 100);
  const remainder = absCents % 100;

  const formattedWhole = whole
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const sign = isNegative ? '-' : showSign && safeCents > 0 ? '+' : '';
  const decimalPart =
    remainder === 0 ? '' : `,${remainder.toString().padStart(2, '0')}`;

  return `${sign}${currencySymbol}${formattedWhole}${decimalPart}`;
}
