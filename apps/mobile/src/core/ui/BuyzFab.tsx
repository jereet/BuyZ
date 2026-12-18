import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export interface BuyzFabProps {
  icon: React.ReactNode;
  onPress: () => void;
  label?: string;
  accessibilityLabel: string;
  style?: ViewStyle;
}

export function BuyzFab({
  icon,
  onPress,
  label,
  accessibilityLabel,
  style,
}: BuyzFabProps) {
  const { colors, fontFamilies, radius } = useTheme();
  const isPill = Boolean(label);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.base,
        isPill ? styles.pill : styles.circle,
        {
          borderRadius: radius.pill,
          backgroundColor: pressed ? colors.accentPressed : colors.accent,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {icon}
      {label ? (
        <Text
          style={[
            styles.label,
            { fontFamily: fontFamilies.headingSemiBold, color: colors.textOnPrimary },
          ]}
        >
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  circle: {
    width: 56,
    height: 56,
  },
  pill: {
    height: 48,
    paddingHorizontal: 18,
  },
  label: {
    fontSize: 15,
    lineHeight: 20,
  },
});
