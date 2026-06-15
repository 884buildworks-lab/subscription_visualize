import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../theme';

interface Props {
  icon?: string;
  title?: string;
  message?: string;
  onAdd?: () => void;
}

export const EmptyState: React.FC<Props> = ({
  icon = 'receipt-outline',
  title = 'サブスクがありません',
  message = '右上の＋ボタンからサブスクを追加してください',
  onAdd,
}) => {
  const theme = useAppTheme();

  return (
    <View
      style={styles.container}
      accessibilityRole="text"
      accessibilityLabel={`${title}. ${message}`}
    >
      <Icon name={icon} size={64} color={theme.colors.textTertiary} />
      <Text
        style={[
          theme.typography.headingSmall,
          { color: theme.colors.text, marginTop: theme.spacing.lg },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          theme.typography.bodyMedium,
          {
            color: theme.colors.textSecondary,
            textAlign: 'center',
            marginTop: theme.spacing.sm,
          },
        ]}
      >
        {message}
      </Text>
      {onAdd && (
        <TouchableOpacity
          onPress={onAdd}
          style={[
            styles.addButton,
            { backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.full },
          ]}
          accessibilityRole="button"
          accessibilityLabel="サブスクを追加する"
        >
          <Icon name="add" size={20} color="#FFFFFF" />
          <Text style={[theme.typography.labelLarge, { color: '#FFFFFF' }]}>
            サブスクを追加
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 24,
  },
});
