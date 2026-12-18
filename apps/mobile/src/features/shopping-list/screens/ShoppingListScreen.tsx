import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../core/theme';
import { BuyzCard } from '../../../core/ui';

export function ShoppingListScreen() {
  const { colors, spacing, typography } = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgApp }]}
    >
      <View style={[styles.content, { padding: spacing.lg, gap: spacing.lg }]}>
        <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
          Lista de Compras
        </Text>
        <BuyzCard>
          <Text style={[typography.listItem, { color: colors.textPrimary }]}>
            Lista colaborativa lista para conectar con M3 y M4.
          </Text>
          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, marginTop: spacing.xs },
            ]}
          >
            Acá se mostrarán los filtros por comercio/pasillo, ítems pendientes y Comprados hoy.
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
