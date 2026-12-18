import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export interface BuyzCardProps {
  children: React.ReactNode;
  highlighted?: boolean;
  borderColorOverride?: string;
  style?: ViewStyle;
}

export function BuyzCard({
  children,
  highlighted = false,
  borderColorOverride,
  style,
}: BuyzCardProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgCard,
          borderRadius: radius.card,
          borderWidth: highlighted ? 2 : 1,
          borderColor:
            borderColorOverride ??
            (highlighted ? colors.primary : colors.borderSubtle),
          padding: spacing.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
});
