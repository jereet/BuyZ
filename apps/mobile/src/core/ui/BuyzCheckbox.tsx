import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '../theme';

export interface BuyzCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
}

export function BuyzCheckbox({
  checked,
  onToggle,
  disabled = false,
  accessibilityLabel,
}: BuyzCheckboxProps) {
  const { colors, iconStrokeWidth, radius, touchTarget } = useTheme();

  return (
    <Pressable
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.touchArea,
        {
          minWidth: touchTarget.minSize,
          minHeight: touchTarget.minSize,
          transform: [{ scale: pressed && !disabled ? 0.94 : 1 }],
        },
      ]}
    >
      <View
        style={[
          styles.circle,
          {
            borderRadius: radius.pill,
            backgroundColor: disabled
              ? colors.disabledBg
              : checked
                ? colors.success
                : 'transparent',
            borderColor: disabled
              ? colors.disabledText
              : checked
                ? colors.success
                : colors.borderInput,
          },
        ]}
      >
        {checked ? (
          <Check
            size={16}
            color={disabled ? colors.disabledText : colors.textOnPrimary}
            strokeWidth={iconStrokeWidth + 0.5}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
