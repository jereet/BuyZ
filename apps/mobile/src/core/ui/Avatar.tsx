import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function Avatar({ name, imageUrl, size = 36 }: AvatarProps) {
  const { colors, fontFamilies, radius } = useTheme();

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        accessibilityLabel={name}
        style={{
          width: size,
          height: size,
          borderRadius: radius.pill,
          backgroundColor: colors.borderSubtle,
        }}
      />
    );
  }

  return (
    <View
      accessibilityLabel={name}
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: radius.pill,
          backgroundColor: colors.primarySoft,
        },
      ]}
    >
      <Text
        style={{
          fontFamily: fontFamilies.headingSemiBold,
          fontSize: Math.round(size * 0.4),
          color: colors.primary,
        }}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
