import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { useAppTheme } from '../theme';
import { useSubscriptionStore } from '../store/subscriptionStore';
import {
  getMonthlyEquivalent,
  formatCurrency,
  getCategoryLabel,
  convertCurrency,
} from '../utils/calculations';
import { Category, Currency } from '../types';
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 32;

export const AnalyticsScreen: React.FC = () => {
  const theme = useAppTheme();
  const subscriptions = useSubscriptionStore(s => s.subscriptions);
  const settings = useSubscriptionStore(s => s.settings);
  const getMonthlyTotal = useSubscriptionStore(s => s.getMonthlyTotal);
  const getYearlyTotal = useSubscriptionStore(s => s.getYearlyTotal);

  const active = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return subscriptions.filter(sub => {
      if (!sub.isActive) return false;
      const start = new Date(sub.startDate);
      start.setHours(0, 0, 0, 0);
      return start <= today;
    });
  }, [subscriptions]);

  const monthlyTotal = getMonthlyTotal();
  const yearlyTotal = getYearlyTotal();

  // カテゴリ別集計
  const categoryData = useMemo(() => {
    const map = new Map<Category, number>();
    active.forEach(sub => {
      const monthly = getMonthlyEquivalent(sub.price, sub.billingCycle, sub.sharedWith);
      const inDisplay = convertCurrency(
        monthly,
        sub.currency,
        settings.currency,
        settings.exchangeRates,
      );
      map.set(sub.category, (map.get(sub.category) ?? 0) + inDisplay);
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        name: getCategoryLabel(category),
        amount,
        color: CATEGORY_COLORS[category] ?? theme.colors.primary,
        legendFontColor: theme.colors.text,
        legendFontSize: 12,
      }));
  }, [active, settings]);

  // 支出上位
  const topSubscriptions = useMemo(() => {
    return [...active]
      .map(sub => ({
        ...sub,
        monthlyInDisplay: convertCurrency(
          getMonthlyEquivalent(sub.price, sub.billingCycle, sub.sharedWith),
          sub.currency,
          settings.currency,
          settings.exchangeRates,
        ),
      }))
      .sort((a, b) => b.monthlyInDisplay - a.monthlyInDisplay)
      .slice(0, 5);
  }, [active, settings]);

  const chartConfig = {
    backgroundColor: theme.colors.surface,
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
    labelColor: () => theme.colors.textSecondary,
    style: { borderRadius: 16 },
    propsForDotProps: {
      r: '4',
      strokeWidth: '2',
      stroke: theme.colors.primary,
    },
  };

  // 過去6ヶ月のサンプルデータ（実際には履歴DBが必要）
  const currentMonthly = Math.round(monthlyTotal);
  const barData = {
    labels: ['1月前', '2月前', '3月前', '2月前', '先月', '今月'],
    datasets: [
      {
        data: [
          currentMonthly * 0.9,
          currentMonthly * 0.95,
          currentMonthly * 1.02,
          currentMonthly * 0.98,
          currentMonthly * 1.01,
          currentMonthly,
        ],
      },
    ],
  };

  const StatCard = ({
    label,
    value,
    icon,
  }: {
    label: string;
    value: string;
    icon: string;
  }) => (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          borderColor: theme.colors.border,
        },
      ]}
      accessibilityRole="text"
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text style={[theme.typography.labelMedium, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
      <Text style={[theme.typography.headingMedium, { color: theme.colors.text, marginTop: 4 }]}>
        {value}
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={[theme.typography.headingLarge, { color: theme.colors.text, marginBottom: 16 }]}
          accessibilityRole="header"
        >
          分析
        </Text>

        {/* サマリーカード */}
        <View style={styles.statRow}>
          <StatCard
            label="月額合計"
            value={formatCurrency(monthlyTotal, settings.currency)}
            icon="calendar"
          />
          <StatCard
            label="年間合計"
            value={formatCurrency(yearlyTotal, settings.currency)}
            icon="trending-up"
          />
        </View>
        <View style={styles.statRow}>
          <StatCard label="契約数" value={`${active.length}件`} icon="list" />
          <StatCard
            label="1日あたり"
            value={formatCurrency(monthlyTotal / 30, settings.currency)}
            icon="today"
          />
        </View>

        {/* カテゴリ別円グラフ */}
        {categoryData.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.borderRadius.lg,
              },
            ]}
          >
            <Text
              style={[theme.typography.headingSmall, { color: theme.colors.text, marginBottom: 16 }]}
              accessibilityRole="header"
            >
              カテゴリ別支出
            </Text>
            <PieChart
              data={categoryData}
              width={CHART_WIDTH - 32}
              height={180}
              chartConfig={chartConfig}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              hasLegend
            />
          </View>
        )}

        {/* 月次推移 */}
        {active.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.borderRadius.lg,
              },
            ]}
          >
            <Text
              style={[theme.typography.headingSmall, { color: theme.colors.text, marginBottom: 16 }]}
              accessibilityRole="header"
            >
              月次推移
            </Text>
            <BarChart
              data={barData}
              width={CHART_WIDTH - 32}
              height={180}
              chartConfig={chartConfig}
              yAxisLabel={settings.currency === 'JPY' ? '¥' : '$'}
              yAxisSuffix=""
              showBarTops={false}
              fromZero
            />
          </View>
        )}

        {/* 支出ランキング */}
        {topSubscriptions.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.borderRadius.lg,
              },
            ]}
          >
            <Text
              style={[theme.typography.headingSmall, { color: theme.colors.text, marginBottom: 12 }]}
              accessibilityRole="header"
            >
              支出ランキング
            </Text>
            {topSubscriptions.map((sub, index) => (
              <View
                key={sub.id}
                style={styles.rankItem}
                accessibilityRole="text"
                accessibilityLabel={`${index + 1}位: ${sub.name}、月額${formatCurrency(sub.monthlyInDisplay, settings.currency)}`}
              >
                <Text
                  style={[
                    theme.typography.headingSmall,
                    { color: theme.colors.primary, width: 28 },
                  ]}
                >
                  {index + 1}
                </Text>
                <View
                  style={[
                    styles.rankIcon,
                    { backgroundColor: sub.color + '20' },
                  ]}
                >
                  <Text style={{ fontSize: 16 }}>
                    {/* Ionicons fallback */}
                  </Text>
                </View>
                <Text
                  style={[theme.typography.bodyLarge, { color: theme.colors.text, flex: 1 }]}
                  numberOfLines={1}
                >
                  {sub.name}
                </Text>
                <View style={styles.rankRight}>
                  <Text style={[theme.typography.labelLarge, { color: theme.colors.text }]}>
                    {formatCurrency(sub.monthlyInDisplay, settings.currency)}
                  </Text>
                  <Text style={[theme.typography.bodySmall, { color: theme.colors.textSecondary }]}>
                    /月
                  </Text>
                </View>
                {/* 割合バー */}
                <View
                  style={[
                    styles.rankBar,
                    {
                      backgroundColor: sub.color + '30',
                      width: `${(sub.monthlyInDisplay / monthlyTotal) * 100}%`,
                    },
                  ]}
                />
              </View>
            ))}
          </View>
        )}

        {active.length === 0 && (
          <Text
            style={[
              theme.typography.bodyMedium,
              { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 40 },
            ]}
          >
            サブスクを追加すると分析が表示されます
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
  },
  card: {
    padding: 16,
    marginBottom: 16,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  rankIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rankRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  rankBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 3,
    borderRadius: 2,
  },
});
