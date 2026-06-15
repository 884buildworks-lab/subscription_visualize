import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  PanResponder,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Subscription, Currency } from '../types';
import { AppTheme } from '../theme';
import { formatCurrency, convertCurrency, getDaysUntilNextBilling, isFreeTrial, getCategoryLabel, getBillingCycleLabel } from '../utils/calculations';
import CategoryBadge from './CategoryBadge';

interface Props {
  subscription: Subscription;
  onPress: () => void;
  onDelete: () => void;
  theme: AppTheme;
  displayCurrency: Currency;
  exchangeRates: Record<Currency, number>;
}

const SWIPE_THRESHOLD = -80;
const DELETE_WIDTH = 80;

export default function SubscriptionCard({ subscription, onPress, onDelete, theme, displayCurrency, exchangeRates }: Props): React.JSX.Element {
  const [swiped, setSwiped] = useState(false);
  const translateX = useRef(new Animated.Value(0)).current;
  const today = new Date();

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 5 && Math.abs(gs.dy) < 20,
      onPanResponderMove: (_, gs) => {
        const newX = Math.max(SWIPE_THRESHOLD * 1.5, Math.min(0, gs.dx + (swiped ? SWIPE_THRESHOLD : 0)));
        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gs) => {
        const currentX = swiped ? gs.dx + SWIPE_THRESHOLD : gs.dx;
        if (currentX < SWIPE_THRESHOLD / 2) {
          Animated.spring(translateX, { toValue: SWIPE_THRESHOLD, useNativeDriver: true }).start();
          setSwiped(true);
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
          setSwiped(false);
        }
      },
    }),
  ).current;

  const displayAmount = convertCurrency(subscription.price, subscription.currency, displayCurrency, exchangeRates);
  const daysUntil = getDaysUntilNextBilling(subscription.nextBillingDate);
  const inTrial = isFreeTrial(subscription, today);
  const { colors, typography, spacing, borderRadius } = theme;

  const styles = StyleSheet.create({
    container: {
      marginHorizontal: spacing.lg,
      marginVertical: spacing.xs,
      overflow: 'hidden',
      borderRadius: borderRadius.lg,
    },
    deleteButton: {
      position: 'absolute',
      right: 0,
      top: 0,
      bottom: 0,
      width: DELETE_WIDTH,
      backgroundColor: colors.error,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: borderRadius.lg,
    },
    deleteText: {
      ...typography.labelSmall,
      color: '#fff',
      marginTop: 4,
    },
    card: {
      flexDirection: 'row',
      backgroundColor: colors.cardBackground,
      borderRadius: borderRadius.lg,
      overflow: 'hidden',
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 1,
      shadowRadius: 4,
      elevation: 3,
    },
    colorBar: {
      width: 5,
      backgroundColor: subscription.color,
    },
    iconContainer: {
      width: 52,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: spacing.md,
    },
    iconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: subscription.color + '22',
    },
    content: {
      flex: 1,
      paddingVertical: spacing.md,
      paddingRight: spacing.md,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    name: {
      ...typography.labelLarge,
      color: colors.text,
      flex: 1,
    },
    price: {
      ...typography.labelLarge,
      color: colors.text,
    },
    bottomRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      flexWrap: 'wrap',
    },
    billingCycle: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    daysLabel: {
      ...typography.caption,
      color: daysUntil <= 3 ? colors.error : daysUntil <= 7 ? colors.warning : colors.textSecondary,
    },
    trialBadge: {
      backgroundColor: colors.success + '22',
      paddingHorizontal: spacing.xs,
      paddingVertical: 2,
      borderRadius: borderRadius.full,
    },
    trialText: {
      ...typography.labelSmall,
      color: colors.success,
    },
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel={`${subscription.name}を削除`}>
        <Icon name="delete" size={24} color="#fff" />
        <Text style={styles.deleteText}>削除</Text>
      </TouchableOpacity>
      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        <TouchableOpacity
          style={styles.card}
          onPress={onPress}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={`${subscription.name}、月額${formatCurrency(displayAmount, displayCurrency)}、次回請求${daysUntil}日後`}
          accessibilityHint="タップして詳細を編集">
          <View style={styles.colorBar} />
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Icon name={subscription.iconName ?? 'apps'} size={20} color={subscription.color} />
            </View>
          </View>
          <View style={styles.content}>
            <View style={styles.topRow}>
              <Text style={styles.name} numberOfLines={1}>{subscription.name}</Text>
              <Text style={styles.price}>{formatCurrency(displayAmount, displayCurrency)}</Text>
            </View>
            <View style={styles.bottomRow}>
              <View style={styles.badgeRow}>
                <CategoryBadge category={subscription.category} />
                {inTrial && (
                  <View style={styles.trialBadge}>
                    <Text style={styles.trialText}>無料トライアル中</Text>
                  </View>
                )}
              </View>
              <Text style={styles.daysLabel}>
                {daysUntil === 0 ? '今日' : daysUntil > 0 ? `${daysUntil}日後` : `${Math.abs(daysUntil)}日前`}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}
