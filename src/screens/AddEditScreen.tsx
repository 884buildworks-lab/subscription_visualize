import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { format, addMonths, addYears } from 'date-fns';
import { useAppTheme } from '../theme';
import { useSubscriptionStore } from '../store/subscriptionStore';
import {
  Subscription,
  BillingCycle,
  Currency,
  Category,
} from '../types';
import { serviceTemplates } from '../data/serviceTemplates';

const CATEGORY_COLORS: Record<string, string> = {
  entertainment: '#E50914',
  music: '#1DB954',
  news: '#DC001A',
  productivity: '#D83B01',
  health: '#10B981',
  finance: '#F59E0B',
  cloud: '#4285F4',
  education: '#58CC02',
  gaming: '#107C10',
  other: '#888888',
};

const SERVICE_TEMPLATES = serviceTemplates;
import { getCategoryLabel, getBillingCycleLabel } from '../utils/calculations';
import { CategoryBadge } from '../components/CategoryBadge';

type RouteParams = {
  AddEdit: { subscription: Subscription | null };
};

const BILLING_CYCLES: BillingCycle[] = ['monthly', 'yearly', 'quarterly', 'weekly'];
const CURRENCIES: Currency[] = ['JPY', 'USD', 'EUR', 'GBP'];
const CATEGORIES: Category[] = [
  'entertainment', 'music', 'news', 'productivity',
  'health', 'finance', 'cloud', 'education', 'gaming', 'other',
];
const REMINDER_OPTIONS = [0, 1, 3, 7, 14];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function defaultNextBilling(cycle: BillingCycle): string {
  const today = new Date();
  if (cycle === 'yearly') return format(addYears(today, 1), 'yyyy-MM-dd');
  if (cycle === 'quarterly') return format(addMonths(today, 3), 'yyyy-MM-dd');
  return format(addMonths(today, 1), 'yyyy-MM-dd');
}

export const AddEditScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, 'AddEdit'>>();
  const existing = route.params?.subscription ?? null;
  const addSubscription = useSubscriptionStore(s => s.addSubscription);
  const updateSubscription = useSubscriptionStore(s => s.updateSubscription);
  const deleteSubscription = useSubscriptionStore(s => s.deleteSubscription);
  const settings = useSubscriptionStore(s => s.settings);

  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(existing?.price.toString() ?? '');
  const [currency, setCurrency] = useState<Currency>(existing?.currency ?? settings.currency);
  const [cycle, setCycle] = useState<BillingCycle>(existing?.billingCycle ?? 'monthly');
  const [startDate, setStartDate] = useState(existing?.startDate ?? format(new Date(), 'yyyy-MM-dd'));
  const [nextBilling, setNextBilling] = useState(
    existing?.nextBillingDate ?? defaultNextBilling('monthly'),
  );
  const [category, setCategory] = useState<Category>(existing?.category ?? 'other');
  const [color, setColor] = useState(existing?.color ?? CATEGORY_COLORS['other']);
  const [iconName, setIconName] = useState(existing?.iconName ?? 'receipt');
  const [note, setNote] = useState(existing?.note ?? '');
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);
  const [trialEndDate, setTrialEndDate] = useState(existing?.trialEndDate ?? '');
  const [sharedWith, setSharedWith] = useState(existing?.sharedWith?.toString() ?? '1');
  const [reminderDays, setReminderDays] = useState(
    existing?.reminderDays ?? settings.defaultReminderDays,
  );
  const [showTemplates, setShowTemplates] = useState(!existing);

  useEffect(() => {
    setNextBilling(defaultNextBilling(cycle));
  }, [cycle]);

  const applyTemplate = (templateId: string) => {
    const tpl = SERVICE_TEMPLATES.find(t => t.id === templateId);
    if (!tpl) return;
    setName(tpl.name);
    setPrice(tpl.defaultPrice.toString());
    setCurrency(tpl.currency);
    setCycle(tpl.billingCycle);
    setCategory(tpl.category);
    setColor(tpl.color);
    setIconName(tpl.iconName);
    setShowTemplates(false);
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('入力エラー', 'サービス名を入力してください');
      return;
    }
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('入力エラー', '正しい金額を入力してください');
      return;
    }

    const sub: Subscription = {
      id: existing?.id ?? generateId(),
      name: name.trim(),
      price: parsedPrice,
      currency,
      billingCycle: cycle,
      nextBillingDate: nextBilling,
      startDate,
      category,
      color,
      iconName,
      note: note.trim() || undefined,
      isActive,
      trialEndDate: trialEndDate || undefined,
      sharedWith: parseInt(sharedWith, 10) > 1 ? parseInt(sharedWith, 10) : undefined,
      reminderDays,
    };

    if (existing) {
      updateSubscription(existing.id, sub);
    } else {
      addSubscription(sub);
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert(
      `${existing.name}を削除`,
      '削除すると元に戻せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: () => {
            deleteSubscription(existing.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const Field = ({
    label,
    children,
  }: {
    label: string;
    children: React.ReactNode;
  }) => (
    <View style={styles.field}>
      <Text
        style={[theme.typography.labelMedium, { color: theme.colors.textSecondary }]}
        accessibilityRole="text"
      >
        {label}
      </Text>
      {children}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['bottom']}
    >
      <View
        style={[
          styles.navBar,
          { borderBottomColor: theme.colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="戻る"
        >
          <Icon name="chevron-back" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text
          style={[theme.typography.headingSmall, { color: theme.colors.text }]}
          accessibilityRole="header"
        >
          {existing ? 'サブスクを編集' : 'サブスクを追加'}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          accessibilityRole="button"
          accessibilityLabel="保存"
        >
          <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>
            保存
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* テンプレート選択 */}
        {showTemplates ? (
          <View style={styles.section}>
            <Text
              style={[theme.typography.headingSmall, { color: theme.colors.text }]}
              accessibilityRole="header"
            >
              サービスを選択
            </Text>
            <View style={styles.templateGrid}>
              {SERVICE_TEMPLATES.map(tpl => (
                <TouchableOpacity
                  key={tpl.id}
                  style={[
                    styles.templateItem,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      borderRadius: theme.borderRadius.md,
                    },
                  ]}
                  onPress={() => applyTemplate(tpl.id)}
                  accessibilityRole="button"
                  accessibilityLabel={tpl.name}
                >
                  <View
                    style={[
                      styles.templateIcon,
                      { backgroundColor: tpl.color + '20' },
                    ]}
                  >
                    <Icon name={tpl.iconName} size={20} color={tpl.color} />
                  </View>
                  <Text
                    style={[theme.typography.labelSmall, { color: theme.colors.text }]}
                    numberOfLines={1}
                  >
                    {tpl.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.skipButton}
              onPress={() => setShowTemplates(false)}
              accessibilityRole="button"
              accessibilityLabel="手動で入力する"
            >
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.primary }]}>
                手動で入力する →
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.section}>
            {/* サービス名 */}
            <Field label="サービス名 *">
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="例：Netflix"
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.input,
                  theme.typography.bodyLarge,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
                accessibilityLabel="サービス名"
                returnKeyType="next"
              />
            </Field>

            {/* 金額 */}
            <Field label="金額 *">
              <View style={styles.row}>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  placeholder="0"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="decimal-pad"
                  style={[
                    styles.input,
                    theme.typography.bodyLarge,
                    {
                      flex: 1,
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                      borderRadius: theme.borderRadius.md,
                    },
                  ]}
                  accessibilityLabel="金額"
                />
                <View style={styles.chipRow}>
                  {CURRENCIES.map(c => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setCurrency(c)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            currency === c ? theme.colors.primary : theme.colors.surface,
                          borderColor:
                            currency === c ? theme.colors.primary : theme.colors.border,
                          borderRadius: theme.borderRadius.sm,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={c}
                      accessibilityState={{ selected: currency === c }}
                    >
                      <Text
                        style={[
                          theme.typography.labelSmall,
                          { color: currency === c ? '#FFF' : theme.colors.text },
                        ]}
                      >
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Field>

            {/* 請求サイクル */}
            <Field label="請求サイクル">
              <View style={styles.chipRow}>
                {BILLING_CYCLES.map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCycle(c)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          cycle === c ? theme.colors.primary : theme.colors.surface,
                        borderColor: cycle === c ? theme.colors.primary : theme.colors.border,
                        borderRadius: theme.borderRadius.sm,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={getBillingCycleLabel(c)}
                    accessibilityState={{ selected: cycle === c }}
                  >
                    <Text
                      style={[
                        theme.typography.labelSmall,
                        { color: cycle === c ? '#FFF' : theme.colors.text },
                      ]}
                    >
                      {getBillingCycleLabel(c)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>

            {/* 開始日 */}
            <Field label="契約開始日">
              <TextInput
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.input,
                  theme.typography.bodyMedium,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
                accessibilityLabel="契約開始日（YYYY-MM-DD形式）"
              />
            </Field>

            {/* 次回請求日 */}
            <Field label="次回請求日">
              <TextInput
                value={nextBilling}
                onChangeText={setNextBilling}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.input,
                  theme.typography.bodyMedium,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
                accessibilityLabel="次回請求日（YYYY-MM-DD形式）"
              />
            </Field>

            {/* カテゴリ */}
            <Field label="カテゴリ">
              <View style={styles.categoryGrid}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      setColor(CATEGORY_COLORS[cat]);
                    }}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor:
                          category === cat
                            ? CATEGORY_COLORS[cat] + '30'
                            : theme.colors.surface,
                        borderColor:
                          category === cat ? CATEGORY_COLORS[cat] : theme.colors.border,
                        borderRadius: theme.borderRadius.sm,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={getCategoryLabel(cat)}
                    accessibilityState={{ selected: category === cat }}
                  >
                    <Text
                      style={[
                        theme.typography.labelSmall,
                        {
                          color:
                            category === cat
                              ? CATEGORY_COLORS[cat]
                              : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {getCategoryLabel(cat)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>

            {/* 無料体験終了日 */}
            <Field label="無料体験終了日（任意）">
              <TextInput
                value={trialEndDate}
                onChangeText={setTrialEndDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.input,
                  theme.typography.bodyMedium,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
                accessibilityLabel="無料体験終了日（任意、YYYY-MM-DD形式）"
              />
            </Field>

            {/* 人数割り */}
            <Field label="シェア人数">
              <View style={styles.chipRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <TouchableOpacity
                    key={n}
                    onPress={() => setSharedWith(n.toString())}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          sharedWith === n.toString()
                            ? theme.colors.primary
                            : theme.colors.surface,
                        borderColor:
                          sharedWith === n.toString()
                            ? theme.colors.primary
                            : theme.colors.border,
                        borderRadius: theme.borderRadius.sm,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${n}人`}
                    accessibilityState={{ selected: sharedWith === n.toString() }}
                  >
                    <Text
                      style={[
                        theme.typography.labelSmall,
                        { color: sharedWith === n.toString() ? '#FFF' : theme.colors.text },
                      ]}
                    >
                      {n}人
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>

            {/* リマインダー */}
            <Field label="請求リマインダー">
              <View style={styles.chipRow}>
                {REMINDER_OPTIONS.map(d => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setReminderDays(d)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          reminderDays === d ? theme.colors.primary : theme.colors.surface,
                        borderColor:
                          reminderDays === d ? theme.colors.primary : theme.colors.border,
                        borderRadius: theme.borderRadius.sm,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={d === 0 ? '通知なし' : `${d}日前`}
                    accessibilityState={{ selected: reminderDays === d }}
                  >
                    <Text
                      style={[
                        theme.typography.labelSmall,
                        { color: reminderDays === d ? '#FFF' : theme.colors.text },
                      ]}
                    >
                      {d === 0 ? 'なし' : `${d}日前`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>

            {/* メモ */}
            <Field label="メモ（任意）">
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="メモを入力"
                placeholderTextColor={theme.colors.textTertiary}
                multiline
                numberOfLines={3}
                style={[
                  styles.input,
                  theme.typography.bodyMedium,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.borderRadius.md,
                    height: 80,
                    textAlignVertical: 'top',
                  },
                ]}
                accessibilityLabel="メモ"
              />
            </Field>

            {/* アクティブ切り替え */}
            <View
              style={styles.switchRow}
              accessibilityRole="none"
            >
              <Text
                style={[theme.typography.bodyLarge, { color: theme.colors.text }]}
                accessibilityRole="text"
              >
                アクティブ
              </Text>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                accessibilityRole="switch"
                accessibilityLabel="アクティブ状態"
                accessibilityState={{ checked: isActive }}
              />
            </View>

            {/* テンプレート再選択 */}
            <TouchableOpacity
              onPress={() => setShowTemplates(true)}
              style={styles.secondaryButton}
              accessibilityRole="button"
              accessibilityLabel="テンプレートから選ぶ"
            >
              <Icon name="grid-outline" size={16} color={theme.colors.primary} />
              <Text style={[theme.typography.labelMedium, { color: theme.colors.primary }]}>
                テンプレートから選ぶ
              </Text>
            </TouchableOpacity>

            {existing && (
              <TouchableOpacity
                onPress={handleDelete}
                style={[
                  styles.deleteButton,
                  {
                    borderColor: theme.colors.error,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${existing.name}を削除`}
              >
                <Icon name="trash-outline" size={18} color={theme.colors.error} />
                <Text style={[theme.typography.labelMedium, { color: theme.colors.error }]}>
                  削除する
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  content: { paddingBottom: 40 },
  section: { paddingHorizontal: 16, paddingTop: 16 },
  field: { marginBottom: 16 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  templateItem: {
    width: '30%',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    gap: 6,
  },
  templateIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 14,
    borderWidth: 1,
    marginTop: 8,
  },
});
