import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';

export interface BuyzInputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export const BuyzInput = forwardRef<React.ComponentRef<typeof TextInput>, BuyzInputProps>(
  function BuyzInput(
  { label, error, containerStyle, style, onFocus, onBlur, editable = true, ...rest },
  ref,
) {
  const { colors, radius, typography } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.primary
      : colors.borderInput;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text
          style={[
            typography.body,
            styles.label,
            { color: colors.textPrimary },
          ]}
        >
          {label}
        </Text>
      ) : null}

      <TextInput
        ref={ref}
        editable={editable}
        placeholderTextColor={colors.textSecondary}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          typography.listItem,
          styles.input,
          {
            borderRadius: radius.input,
            borderWidth: focused ? 2 : 1,
            borderColor,
            backgroundColor: editable ? colors.bgCard : colors.disabledBg,
            color: editable ? colors.textPrimary : colors.disabledText,
          },
          style,
        ]}
        {...rest}
      />

      {error ? (
        <Text style={[typography.chip, styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    marginBottom: 6,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
  },
  error: {
    marginTop: 4,
  },
});
