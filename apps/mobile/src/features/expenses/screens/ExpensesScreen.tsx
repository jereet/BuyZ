import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../core/theme';
import { BuyzCard, MoneyText } from '../../../core/ui';

export function ExpensesScreen() {
  const { colors, spacing, typography } = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgApp }]}
    >
      <View style={[styles.content, { padding: spacing.lg, gap: spacing.lg }]}>
        <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
          Gastos
        </Text>
        <BuyzCard>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Total del período activo
          </Text>
          <MoneyText cents={0} size="hero" style={{ marginTop: spacing.xs }} />
        </BuyzCard>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flex: 1 },
});
