import { Subscription, BillingCycle, Currency } from '../types';

export function getMonthlyEquivalent(
  price: number,
  cycle: BillingCycle,
  sharedWith?: number,
): number {
  let monthly: number;
  switch (cycle) {
    case 'weekly':
      monthly = price * 52 / 12;
      break;
    case 'monthly':
      monthly = price;
      break;
    case 'quarterly':
      monthly = price / 3;
      break;
    case 'yearly':
      monthly = price / 12;
      break;
    default:
      monthly = price;
  }
  const people = sharedWith && sharedWith > 1 ? sharedWith : 1;
  return monthly / people;
}

export function getMonthlyTotal(
  subscriptions: Subscription[],
  today: Date,
  rates: Record<Currency, number>,
  displayCurrency: Currency,
): number {
  const todayNorm = new Date(today);
  todayNorm.setHours(0, 0, 0, 0);

  return subscriptions
    .filter(sub => {
      if (!sub.isActive) return false;
      const startDate = new Date(sub.startDate);
      startDate.setHours(0, 0, 0, 0);
      return startDate <= todayNorm;
    })
    .reduce((total, sub) => {
      const monthly = getMonthlyEquivalent(sub.price, sub.billingCycle, sub.sharedWith);
      // Convert sub.currency -> JPY -> displayCurrency
      const inJPY = monthly / (rates[sub.currency] ?? 1);
      const inDisplay = inJPY * (rates[displayCurrency] ?? 1);
      return total + inDisplay;
    }, 0);
}

export function getYearlyTotal(
  subscriptions: Subscription[],
  today: Date,
  rates: Record<Currency, number>,
  displayCurrency: Currency,
): number {
  return getMonthlyTotal(subscriptions, today, rates, displayCurrency) * 12;
}

export function getSubscriptionsDueThisMonth(
  subscriptions: Subscription[],
  today: Date,
): Subscription[] {
  const year = today.getFullYear();
  const month = today.getMonth();
  return subscriptions.filter(sub => {
    if (!sub.isActive) return false;
    const billing = new Date(sub.nextBillingDate);
    return billing.getFullYear() === year && billing.getMonth() === month;
  });
}

export function getDaysUntilNextBilling(nextBillingDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const billing = new Date(nextBillingDate);
  billing.setHours(0, 0, 0, 0);
  const diff = billing.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isFreeTrial(subscription: Subscription, today: Date): boolean {
  if (!subscription.trialEndDate) return false;
  const trialEnd = new Date(subscription.trialEndDate);
  trialEnd.setHours(23, 59, 59, 999);
  return today <= trialEnd;
}

export function formatCurrency(amount: number, currency: Currency): string {
  switch (currency) {
    case 'JPY':
      return `¥${Math.round(amount).toLocaleString('ja-JP')}`;
    case 'USD':
      return `$${amount.toFixed(2)}`;
    case 'EUR':
      return `€${amount.toFixed(2)}`;
    case 'GBP':
      return `£${amount.toFixed(2)}`;
    default:
      return `${Math.round(amount).toLocaleString()}`;
  }
}

export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  rates: Record<Currency, number>,
): number {
  if (from === to) return amount;
  // rates are relative to JPY (JPY=1)
  const inJPY = amount / (rates[from] ?? 1);
  return inJPY * (rates[to] ?? 1);
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    entertainment: 'エンタメ',
    music: '音楽',
    news: 'ニュース',
    productivity: '仕事効率',
    health: '健康',
    finance: '金融',
    cloud: 'クラウド',
    education: '教育',
    gaming: 'ゲーム',
    other: 'その他',
  };
  return labels[category] ?? 'その他';
}

export function getBillingCycleLabel(cycle: BillingCycle): string {
  const labels: Record<BillingCycle, string> = {
    weekly: '毎週',
    monthly: '毎月',
    quarterly: '3ヶ月毎',
    yearly: '毎年',
  };
  return labels[cycle] ?? '毎月';
}
