import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { ja } from 'date-fns/locale';
import { useAppTheme } from '../theme';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { Subscription } from '../types';
import { formatCurrency } from '../utils/calculations';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export const CalendarScreen: React.FC = () => {
  const theme = useAppTheme();
  const subscriptions = useSubscriptionStore(s => s.subscriptions);
  const settings = useSubscriptionStore(s => s.settings);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const active = useMemo(() => subscriptions.filter(s => s.isActive), [subscriptions]);

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const firstDayOffset = getDay(startOfMonth(currentMonth));

  const billingMap = useMemo(() => {
    const map = new Map<string, Subscription[]>();
    active.forEach(sub => {
      const date = new Date(sub.nextBillingDate);
      if (
        date.getFullYear() === currentMonth.getFullYear() &&
        date.getMonth() === currentMonth.getMonth()
      ) {
        const key = format(date, 'yyyy-MM-dd');
        const existing = map.get(key) ?? [];
        map.set(key, [...existing, sub]);
      }
    });
    return map;
  }, [active, currentMonth]);

  const selectedSubscriptions = useMemo(() => {
    if (!selectedDate) return [];
    const key = format(selectedDate, 'yyyy-MM-dd');
    return billingMap.get(key) ?? [];
  }, [selectedDate, billingMap]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
          accessibilityRole="button"
          accessibilityLabel="前の月"
        >
          <Icon name="chevron-back" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text
          style={[theme.typography.headingMedium, { color: theme.colors.text }]}
          accessibilityRole="header"
        >
          {format(currentMonth, 'yyyy年M月', { locale: ja })}
        </Text>
        <TouchableOpacity
          onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
          accessibilityRole="button"
          accessibilityLabel="次の月"
        >
          <Icon name="chevron-forward" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* 曜日ヘッダー */}
      <View style={styles.weekdays}>
        {WEEKDAYS.map((d, i) => (
          <Text
            key={d}
            style={[
              theme.typography.labelMedium,
              styles.weekday,
              {
                color:
                  i === 0
                    ? theme.colors.error
                    : i === 6
                    ? theme.colors.info
                    : theme.colors.textSecondary,
              },
            ]}
          >
            {d}
          </Text>
        ))}
      </View>

      {/* カレンダーグリッド */}
      <View style={styles.grid}>
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <View key={`empty-${i}`} style={styles.cell} />
        ))}
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd');
          const daySubscriptions = billingMap.get(key) ?? [];
          const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
          const isToday = isSameDay(day, new Date());
          const dayOfWeek = getDay(day);

          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.cell,
                isSelected && { backgroundColor: theme.colors.primary },
                isToday && !isSelected && { borderColor: theme.colors.primary, borderWidth: 1.5 },
                { borderRadius: theme.borderRadius.sm },
              ]}
              onPress={() => setSelectedDate(isSelected ? null : day)}
              accessibilityRole="button"
              accessibilityLabel={`${format(day, 'M月d日')}${daySubscriptions.length > 0 ? `、${daySubscriptions.length}件の請求` : ''}`}
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  theme.typography.bodyMedium,
                  {
                    color: isSelected
                      ? '#FFFFFF'
                      : dayOfWeek === 0
                      ? theme.colors.error
                      : dayOfWeek === 6
                      ? theme.colors.info
                      : theme.colors.text,
                  },
                ]}
              >
                {format(day, 'd')}
              </Text>
              {daySubscriptions.length > 0 && (
                <View style={styles.dots}>
                  {daySubscriptions.slice(0, 3).map(sub => (
                    <View
                      key={sub.id}
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isSelected ? '#FFFFFF' : sub.color,
                        },
                      ]}
                    />
                  ))}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 選択日の詳細 */}
      {selectedDate && (
        <View
          style={[
            styles.detail,
            {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          <Text
            style={[theme.typography.headingSmall, { color: theme.colors.text, marginBottom: 12 }]}
            accessibilityRole="header"
          >
            {format(selectedDate, 'M月d日（E）', { locale: ja })}
          </Text>
          {selectedSubscriptions.length === 0 ? (
            <Text style={[theme.typography.bodyMedium, { color: theme.colors.textSecondary }]}>
              この日の請求はありません
            </Text>
          ) : (
            <FlatList
              data={selectedSubscriptions}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View
                  style={[styles.detailItem, { borderLeftColor: item.color }]}
                  accessibilityRole="text"
                  accessibilityLabel={`${item.name}、${formatCurrency(item.price, item.currency)}`}
                >
                  <Icon name={item.iconName ?? 'receipt'} size={20} color={item.color} />
                  <Text style={[theme.typography.bodyLarge, { color: theme.colors.text, flex: 1 }]}>
                    {item.name}
                  </Text>
                  <Text style={[theme.typography.labelLarge, { color: theme.colors.text }]}>
                    {formatCurrency(item.price, item.currency)}
                  </Text>
                </View>
              )}
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  weekdays: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dots: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  detail: {
    flex: 1,
    padding: 16,
    borderTopWidth: 1,
    marginTop: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingLeft: 12,
    borderLeftWidth: 3,
    marginBottom: 8,
  },
});
