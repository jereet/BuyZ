import React from 'react';
import { Text, TextStyle } from 'react-native';
import { useTheme } from '../theme';
import { formatCents } from './format-money';

export type MoneyVariant = 'neutral' | 'positive' | 'negative';
export type MoneySize = 'default' | 'hero';

export interface MoneyTextProps {
  cents: number;
  variant?: MoneyVariant;
  size?: MoneySize;
  showSign?: boolean;
  style?: TextStyle;
}

export function MoneyText({
  cents,
  variant = 'neutral',
  size = 'default',
  showSign = false,
  style,
}: MoneyTextProps) {
  const { colors, typography } = useTheme();

  const color =
    variant === 'positive'
      ? colors.success
      : variant === 'negative'
        ? colors.danger
        : colors.textPrimary;

  const baseType = size === 'hero' ? typography.amountHero : typography.amount;

  return (
    <Text style={[baseType, { color }, style]}>
      {formatCents(cents, { showSign })}
    </Text>
  );
}
