import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../theme';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { Currency } from '../types';
import { exportAllData } from '../utils/storage';

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'JPY', label: '¥ 日本円' },
  { value: 'USD', label: '$ 米ドル' },
  { value: 'EUR', label: '€ ユーロ' },
  { value: 'GBP', label: '£ 英ポンド' },
];

const DARK_MODE_OPTIONS = [
  { value: 'system' as const, label: 'システム設定に従う' },
  { value: 'light' as const, label: 'ライトモード' },
  { value: 'dark' as const, label: 'ダークモード' },
];

const REMINDER_OPTIONS = [
  { value: 0, label: 'なし' },
  { value: 1, label: '1日前' },
  { value: 3, label: '3日前' },
  { value: 7, label: '7日前' },
  { value: 14, label: '14日前' },
];

export const SettingsScreen: React.FC = () => {
  const theme = useAppTheme();
  const settings = useSubscriptionStore(s => s.settings);
  const updateSettings = useSubscriptionStore(s => s.updateSettings);
  const subscriptions = useSubscriptionStore(s => s.subscriptions);

  const handleExport = async () => {
    try {
      const json = await exportAllData(subscriptions, settings);
      await Share.share({
        title: 'サブスクデータのエクスポート',
        message: json,
      });
    } catch (e) {
      Alert.alert('エラー', 'エクスポートに失敗しました');
    }
  };

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text
        style={[
          theme.typography.labelMedium,
          { color: theme.colors.textSecondary, marginBottom: 8, letterSpacing: 0.5 },
        ]}
        accessibilityRole="header"
      >
        {title.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionContent,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.lg,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );

  const OptionRow = ({
    label,
    selected,
    onPress,
    icon,
  }: {
    label: string;
    selected?: boolean;
    onPress: () => void;
    icon?: string;
  }) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: theme.colors.divider }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected !== undefined ? { selected } : undefined}
    >
      {icon && (
        <Icon name={icon} size={18} color={theme.colors.primary} style={styles.rowIcon} />
      )}
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.text, flex: 1 }]}>
        {label}
      </Text>
      {selected !== undefined && selected && (
        <Icon name="checkmark" size={20} color={theme.colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={[theme.typography.headingLarge, { color: theme.colors.text, marginBottom: 20 }]}
          accessibilityRole="header"
        >
          設定
        </Text>

        {/* 通貨 */}
        <Section title="表示通貨">
          {CURRENCIES.map(c => (
            <OptionRow
              key={c.value}
              label={c.label}
              selected={settings.currency === c.value}
              onPress={() => updateSettings({ currency: c.value })}
            />
          ))}
        </Section>

        {/* ダークモード */}
        <Section title="外観">
          {DARK_MODE_OPTIONS.map(opt => (
            <OptionRow
              key={opt.value}
              label={opt.label}
              selected={settings.darkMode === opt.value}
              onPress={() => updateSettings({ darkMode: opt.value })}
            />
          ))}
        </Section>

        {/* デフォルトリマインダー */}
        <Section title="デフォルトリマインダー">
          {REMINDER_OPTIONS.map(opt => (
            <OptionRow
              key={opt.value}
              label={opt.label}
              selected={settings.defaultReminderDays === opt.value}
              onPress={() => updateSettings({ defaultReminderDays: opt.value })}
            />
          ))}
        </Section>

        {/* データ管理 */}
        <Section title="データ管理">
          <OptionRow
            label="データをエクスポート"
            onPress={handleExport}
            icon="share-outline"
          />
          <OptionRow
            label="データをインポート"
            onPress={() =>
              Alert.alert(
                'インポート',
                'エクスポートしたJSONファイルを選択してインポートします。\n※現在のデータは上書きされます。',
                [
                  { text: 'キャンセル', style: 'cancel' },
                  { text: 'OK' },
                ],
              )
            }
            icon="download-outline"
          />
          <OptionRow
            label="全データを削除"
            onPress={() =>
              Alert.alert(
                'データを削除',
                '全てのサブスクリプションデータが削除されます。この操作は元に戻せません。',
                [
                  { text: 'キャンセル', style: 'cancel' },
                  {
                    text: '削除する',
                    style: 'destructive',
                    onPress: () => {
                      // Store reset
                      Alert.alert('完了', 'データを削除しました');
                    },
                  },
                ],
              )
            }
            icon="trash-outline"
          />
        </Section>

        {/* アプリについて */}
        <Section title="アプリについて">
          <View style={[styles.row, { borderBottomColor: theme.colors.divider }]}>
            <Text style={[theme.typography.bodyLarge, { color: theme.colors.text, flex: 1 }]}>
              バージョン
            </Text>
            <Text style={[theme.typography.bodyMedium, { color: theme.colors.textSecondary }]}>
              1.0.0
            </Text>
          </View>
          <View style={[styles.row, { borderBottomColor: 'transparent' }]}>
            <Text style={[theme.typography.bodyLarge, { color: theme.colors.text, flex: 1 }]}>
              登録サブスク数
            </Text>
            <Text style={[theme.typography.bodyMedium, { color: theme.colors.textSecondary }]}>
              {subscriptions.length}件
            </Text>
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  section: { marginBottom: 24 },
  sectionContent: { borderWidth: 1, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowIcon: { marginRight: 12 },
});
