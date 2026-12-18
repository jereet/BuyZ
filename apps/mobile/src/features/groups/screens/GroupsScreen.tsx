import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../core/theme';
import { BuyzCard } from '../../../core/ui';

export function GroupsScreen() {
  const { colors, spacing, typography } = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgApp }]}
    >
      <View style={[styles.content, { padding: spacing.lg, gap: spacing.lg }]}>
        <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
          Mis Grupos
        </Text>
        <BuyzCard>
          <Text style={[typography.listItem, { color: colors.textPrimary }]}>
            Gestión multi-grupo lista para conectar con M1 y M2.
          </Text>
          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, marginTop: spacing.xs },
            ]}
          >
            Acá podrás cambiar de grupo activo, compartir códigos de invitación y aprobar solicitudes.
          </Text>
        </BuyzCard>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flex: 1 },
});
