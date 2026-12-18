import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../theme';

export interface BuyzBottomSheetProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function BuyzBottomSheet({
  visible,
  title,
  onClose,
  children,
}: BuyzBottomSheetProps) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.backdrop }]}
          onPress={onClose}
          accessibilityLabel="Cerrar panel"
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.bgCard,
              borderTopLeftRadius: radius.card + 4,
              borderTopRightRadius: radius.card + 4,
              borderColor: colors.borderSubtle,
              padding: spacing.xl,
            },
          ]}
        >
          <View
            style={[
              styles.handle,
              { backgroundColor: colors.borderInput, borderRadius: radius.pill },
            ]}
          />
          {title ? (
            <Text
              style={[
                typography.sectionTitle,
                styles.title,
                { color: colors.textPrimary },
              ]}
            >
              {title}
            </Text>
          ) : null}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    borderTopWidth: 1,
    gap: 12,
  },
  handle: {
    width: 40,
    height: 4,
    alignSelf: 'center',
    marginBottom: 4,
  },
  title: {
    marginBottom: 4,
  },
});
