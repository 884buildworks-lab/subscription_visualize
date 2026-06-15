import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Currency } from '../types';
import { AppTheme } from '../theme';
import { formatCurrency } from '../utils/calculations';

interface Props {
  monthlyTotal: number;
  yearlyTotal: number;
  showYearly: boolean;
  currency: Currency;
  onToggle: () => void;
  theme: AppTheme;
}

export default function TotalSummary({ monthlyTotal, yearlyTotal, showYearly, currency, onToggle, theme }: Props): React.JSX.Element {
  const { colors, typography, spacing, borderRadius } = theme;
  const amount = showYearly ? yearlyTotal : monthlyTotal;
  const label = showYearly ? '年額合計' : '月額合計';
  const toggleLabel = showYearly ? '月額に切替' : '年額に切替';

  const styles = StyleSheet.create({
    container: {
      marginHorizontal: spacing.lg,
      marginVertical: spacing.md,
      backgroundColor: colors.primary,
      borderRadius: borderRadius.xxl,
      padding: spacing.xxl,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    },
    label: {
      ...typography.labelMedium,
      color: 'rgba(255,255,255,0.8)',
      marginBottom: spacing.xs,
    },
    amount: {
      fontSize: 42,
      fontWeight: '800',
      color: '#FFFFFF',
      letterSpacing: -1,
    },
    toggleButton: {
      marginTop: spacing.md,
      alignSelf: 'flex-start',
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.full,
    },
    toggleText: {
      ...typography.labelMedium,
      color: '#FFFFFF',
    },
  });

  return (
    <View
      style={styles.container}
      accessibilityRole="summary"
      accessibilityLabel={`${label}: ${formatCurrency(amount, currency)}`}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.amount}>{formatCurrency(amount, currency)}</Text>
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={toggleLabel}
        accessibilityHint="タップして表示期間を切り替えます">
        <Text style={styles.toggleText}>{toggleLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}
