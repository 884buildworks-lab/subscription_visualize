export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'quarterly';
export type Currency = 'JPY' | 'USD' | 'EUR' | 'GBP';
export type Category =
  | 'entertainment'
  | 'music'
  | 'news'
  | 'productivity'
  | 'health'
  | 'finance'
  | 'cloud'
  | 'education'
  | 'gaming'
  | 'other';

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: Currency;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  startDate: string;
  category: Category;
  color: string;
  iconName?: string;
  logoUri?: string;
  note?: string;
  isActive: boolean;
  trialEndDate?: string;
  sharedWith?: number;
  reminderDays?: number;
  cancellationReminder?: string;
  templateId?: string;
}

export interface AppSettings {
  currency: Currency;
  darkMode: 'system' | 'light' | 'dark';
  notificationsEnabled: boolean;
  defaultReminderDays: number;
  exchangeRates: Record<Currency, number>;
}

export interface ServiceTemplate {
  id: string;
  name: string;
  category: Category;
  color: string;
  defaultPrice: number;
  currency: Currency;
  iconName: string;
  billingCycle: BillingCycle;
}
