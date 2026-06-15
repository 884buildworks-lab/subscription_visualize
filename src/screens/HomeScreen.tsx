import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  SectionList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useAppTheme } from '../theme';
import {
  getMonthlyTotal,
  getYearlyTotal,
  getSubscriptionsDueThisMonth,
  formatCurrency,
  getDaysUntilNextBilling,
} from '../utils/calculations';
import { HomeStackParamList } from '../navigation';
import { Subscription } from '../types';
import SubscriptionCard from '../components/SubscriptionCard';
import TotalSummary from '../components/TotalSummary';
import EmptyState from '../components/EmptyState';

type NavProp = StackNavigationProp<HomeStackParamList, 'Home'>;

export default function HomeScreen(): React.JSX.Element {
  const navigation = useNavigation<NavProp>();
  const theme = useAppTheme();
  const { colors, typography, spacing, borderRadius } = theme;

  const subscriptions = useSubscriptionStore(s => s.subscriptions);
  const settings = useSubscriptionStore(s => s.settings);
  const deleteSubscription = useSubscriptionStore(s => s.deleteSubscription);

  const [showYearly, setShowYearly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date();
  const { exchangeRates, currency } = settings;

  const monthlyTotal = getMonthlyTotal(subscriptions, today, exchangeRates, currency);
  const yearlyTotal = getYearlyTotal(subscriptions, today, exchangeRates, currency);
  const dueThisMonth = getSubscriptionsDueThisMonth(subscriptions, today);

  const activeSubscriptions = subscriptions
    .filter(s => s.isActive)
    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime());

  const filteredDue = dueThisMonth.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const navigateToAdd = () => navigation.navigate('AddEdit', {});
  const navigateToEdit = (id: string) => navigation.navigate('AddEdit', { subscriptionId: id });

  const now = new Date();
  const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.sm,
    },
    greeting: { ...typography.bodySmall, color: colors.textSecondary },
    dateText: { ...typography.headingMedium, color: colors.text },
    headerRight: { flexDirection: 'row', gap: spacing.sm },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      marginHorizontal: spacing.lg,
      marginVertical: spacing.sm,
      borderRadius: borderRadius.full,
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      paddingVertical: spacing.md,
      paddingLeft: spacing.sm,
      ...typography.bodyMedium,
      color: colors.text,
    },
    sectionHeader: {
      ...typography.labelLarge,
      color: colors.textSecondary,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.sm,
    },
    fab: {
      position: 'absolute',
      bottom: spacing.xxl,
      right: spacing.xxl,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 8,
    },
    emptySection: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    emptySectionText: {
      ...typography.bodySmall,
      color: colors.textTertiary,
      fontStyle: 'italic',
    },
  });

  const renderCard = ({ item }: { item: Subscription }) => (
    <SubscriptionCard
      subscription={item}
      onPress={() => navigateToEdit(item.id)}
      onDelete={() => deleteSubscription(item.id)}
      theme={theme}
      displayCurrency={currency}
      exchangeRates={exchangeRates}
    />
  );

  const sections = [
    {
      title: '今月の請求',
      data: filteredDue.length > 0 ? filteredDue : [{ isEmpty: true }],
      isEmpty: filteredDue.length === 0,
    },
    {
      title: 'すべてのサブスク',
      data: activeSubscriptions.length > 0 ? activeSubscriptions : [],
      isEmpty: activeSubscriptions.length === 0,
    },
  ];

  const keyExtractor = (item: any) => item.id ?? 'empty';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>こんにちは</Text>
          <Text style={styles.dateText} accessibilityRole="header">{dateStr}</Text>
        </View>
      </View>

      <TotalSummary
        monthlyTotal={monthlyTotal}
        yearlyTotal={yearlyTotal}
        showYearly={showYearly}
        currency={currency}
        onToggle={() => setShowYearly(v => !v)}
        theme={theme}
      />

      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color={colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="サブスクを検索..."
          placeholderTextColor={colors.textTertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          accessibilityLabel="サブスクリプション検索"
          accessibilityHint="名前で絞り込みます"
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="検索をクリア">
            <Icon name="close" size={20} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {subscriptions.length === 0 ? (
        <EmptyState onAdd={navigateToAdd} />
      ) : (
        <FlatList
          data={activeSubscriptions}
          keyExtractor={keyExtractor}
          renderItem={renderCard}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={
            <>
              <Text style={styles.sectionHeader}>今月の請求</Text>
              {filteredDue.length === 0 ? (
                <View style={styles.emptySection}>
                  <Text style={styles.emptySectionText}>今月の請求予定はありません</Text>
                </View>
              ) : (
                filteredDue.map(item => (
                  <SubscriptionCard
                    key={item.id}
                    subscription={item}
                    onPress={() => navigateToEdit(item.id)}
                    onDelete={() => deleteSubscription(item.id)}
                    theme={theme}
                    displayCurrency={currency}
                    exchangeRates={exchangeRates}
                  />
                ))
              )}
              <Text style={styles.sectionHeader}>すべてのサブスク</Text>
            </>
          }
          ListEmptyComponent={
            <View style={styles.emptySection}>
              <Text style={styles.emptySectionText}>サブスクリプションがありません</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={navigateToAdd}
        accessibilityRole="button"
        accessibilityLabel="サブスクリプションを追加"
        accessibilityHint="新しいサブスクリプションを追加します">
        <Icon name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
