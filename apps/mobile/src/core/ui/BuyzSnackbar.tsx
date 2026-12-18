import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export interface BuyzSnackbarProps {
  visible: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  durationMs?: number;
}

export function BuyzSnackbar({
  visible,
  message,
  actionLabel,
  onAction,
  onDismiss,
  durationMs = 4000,
}: BuyzSnackbarProps) {
  const { colors, radius, typography, touchTarget } = useTheme();

  useEffect(() => {
    if (!visible || durationMs <= 0) {
      return;
    }
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [visible, durationMs, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: radius.button,
          backgroundColor: colors.textPrimary,
        },
      ]}
      accessibilityLiveRegion="polite"
    >
      <Text
        style={[
          typography.body,
          styles.message,
          { color: colors.bgCard },
        ]}
        numberOfLines={2}
      >
        {message}
      </Text>

      {actionLabel && onAction ? (
        <Pressable
          onPress={() => {
            onAction();
            onDismiss();
          }}
          accessibilityRole="button"
          style={[styles.actionBtn, { minHeight: touchTarget.minSize }]}
        >
          <Text style={[typography.chip, { color: colors.primarySoft, fontSize: 14 }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    elevation: 6,
  },
  message: {
    flex: 1,
    paddingVertical: 8,
  },
  actionBtn: {
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
});
