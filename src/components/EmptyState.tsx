import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppTheme } from '../theme';

interface Props {
  onAdd: () => void;
}

export default function EmptyState({ onAdd }: Props): React.JSX.Element {
  const theme = useAppTheme();
  const { colors, typography, spacing, borderRadius } = theme;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.xxxl,
    },
    iconContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    title: {
      ...typography.headingSmall,
      color: colors.text,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    subtitle: {
      ...typography.bodyMedium,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: spacing.xxl,
      lineHeight: 22,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.full,
      gap: spacing.sm,
    },
    addButtonText: {
      ...typography.labelLarge,
      color: '#FFFFFF',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Icon name="inbox" size={40} color={colors.textTertiary} />
      </View>
      <Text style={styles.title}>サブスクリプションがありません</Text>
      <Text style={styles.subtitle}>
        月額・年額のサブスクリプションを{'\n'}追加して支出を管理しましょう
      </Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={onAdd}
        accessibilityRole="button"
        accessibilityLabel="サブスクリプションを追加"
        accessibilityHint="新しいサブスクリプションを追加します">
        <Icon name="add" size={20} color="#FFFFFF" />
        <Text style={styles.addButtonText}>追加する</Text>
      </TouchableOpacity>
    </View>
  );
}
