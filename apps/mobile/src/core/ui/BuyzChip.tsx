import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export type BuyzChipVariant = 'filter' | 'urgent' | 'offer' | 'active' | 'role';

export interface BuyzChipProps {
  label: string;
  selected?: boolean;
  variant?: BuyzChipVariant;
  onPress?: () => void;
  style?: ViewStyle;
}

export function BuyzChip({
  label,
  selected = false,
  variant = 'filter',
  onPress,
  style,
}: BuyzChipProps) {
  const { colors, radius, typography, touchTarget } = useTheme();

  const palette = (() => {
    switch (variant) {
      case 'urgent':
        return {
          bg: colors.dangerSoftBg,
          text: colors.dangerSoftText,
          border: 'transparent',
          borderWidth: 0,
        };
      case 'offer':
        return {
          bg: colors.warningSoftBg,
          text: colors.warning,
          border: 'transparent',
          borderWidth: 0,
        };
      case 'active':
        return {
          bg: colors.primarySoft,
          text: colors.primary,
          border: 'transparent',
          borderWidth: 0,
        };
      case 'role':
        return {
          bg: colors.bgApp,
          text: colors.textSecondary,
          border: colors.borderSubtle,
          borderWidth: 1,
        };
      case 'filter':
      default:
        return selected
          ? {
              bg: colors.primary,
              text: colors.textOnPrimary,
              border: colors.primary,
              borderWidth: 1,
            }
          : {
              bg: colors.bgCard,
              text: colors.textPrimary,
              border: colors.borderInput,
              borderWidth: 1,
            };
    }
  })();

  const content = (
    <View
      style={[
        styles.pill,
        {
          borderRadius: radius.pill,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: palette.borderWidth,
        },
        !onPress ? style : undefined,
      ]}
    >
      <Text style={[typography.chip, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.touchWrapper,
        {
          minHeight: touchTarget.minSize,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchWrapper: {
    justifyContent: 'center',
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
