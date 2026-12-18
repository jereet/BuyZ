import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';

export type BuyzButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'destructiveSoft'
  | 'destructiveSolid';

export interface BuyzButtonProps {
  label: string;
  onPress: () => void;
  variant?: BuyzButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  outlined?: boolean;
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function BuyzButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  outlined = false,
  leftIcon,
  style,
  accessibilityLabel,
}: BuyzButtonProps) {
  const { colors, fontFamilies, radius, touchTarget } = useTheme();
  const isDisabled = disabled || loading;

  const getVisuals = (pressed: boolean) => {
    if (isDisabled) {
      return {
        backgroundColor: colors.disabledBg,
        textColor: colors.disabledText,
        borderColor: 'transparent',
        borderWidth: 0,
      };
    }

    switch (variant) {
      case 'primary':
        return {
          backgroundColor: pressed ? colors.primaryPressed : colors.primary,
          textColor: colors.textOnPrimary,
          borderColor: 'transparent',
          borderWidth: 0,
        };
      case 'secondary':
        return {
          backgroundColor: pressed ? colors.primarySoftPressed : colors.primarySoft,
          textColor: colors.primary,
          borderColor: 'transparent',
          borderWidth: 0,
        };
      case 'tertiary':
        return {
          backgroundColor: pressed ? colors.borderSubtle : 'transparent',
          textColor: colors.primary,
          borderColor: outlined ? colors.borderInput : 'transparent',
          borderWidth: outlined ? 1 : 0,
        };
      case 'destructiveSoft':
        return {
          backgroundColor: pressed ? colors.dangerSoftPressed : colors.dangerSoftBg,
          textColor: colors.dangerSoftText,
          borderColor: 'transparent',
          borderWidth: 0,
        };
      case 'destructiveSolid':
        return {
          backgroundColor: pressed ? colors.dangerPressed : colors.danger,
          textColor: colors.textOnPrimary,
          borderColor: 'transparent',
          borderWidth: 0,
        };
    }
  };

  const heightStyle =
    variant === 'primary' || variant === 'destructiveSolid'
      ? { minHeight: 48, paddingHorizontal: 20 }
      : variant === 'tertiary'
        ? { minHeight: 40, paddingHorizontal: 12 }
        : { minHeight: 44, paddingHorizontal: 16 };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={variant === 'tertiary' ? { top: 4, bottom: 4, left: 4, right: 4 } : undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => {
        const visuals = getVisuals(pressed);
        return [
          styles.base,
          heightStyle,
          {
            minWidth: touchTarget.minSize,
            borderRadius: radius.button,
            backgroundColor: visuals.backgroundColor,
            borderColor: visuals.borderColor,
            borderWidth: visuals.borderWidth,
            transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
          },
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const visuals = getVisuals(pressed);
        return (
          <>
            {loading ? (
              <ActivityIndicator size="small" color={visuals.textColor} />
            ) : (
              <>
                {leftIcon}
                <Text
                  style={[
                    styles.label,
                    {
                      fontFamily: fontFamilies.headingSemiBold,
                      color: visuals.textColor,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </>
            )}
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: 15,
    lineHeight: 20,
  },
});
