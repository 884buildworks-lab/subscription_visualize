import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Subscription, AppSettings, Currency } from '../types';
import { getMonthlyEquivalent } from '../utils/calculations';

const defaultSettings: AppSettings = {
  currency: 'JPY',
  darkMode: 'system',
  notificationsEnabled: true,
  defaultReminderDays: 3,
  exchangeRates: {
    JPY: 1,
    USD: 0.0067,
    EUR: 0.0062,
    GBP: 0.0053,
  },
};

interface SubscriptionStore {
  subscriptions: Subscription[];
  settings: AppSettings;
  addSubscription: (subscription: Subscription) => void;
  updateSubscription: (id: string, updates: Partial<Subscription>) => void;
  deleteSubscription: (id: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  getActiveSubscriptions: () => Subscription[];
  getMonthlyTotal: () => number;
  getYearlyTotal: () => number;
}

export const useSubscriptionStore = create<SubscriptionStore>()(
  persist(
    (set, get) => ({
      subscriptions: [],
      settings: defaultSettings,

      addSubscription: (subscription: Subscription) => {
        set(state => ({
          subscriptions: [...state.subscriptions, subscription],
        }));
      },

      updateSubscription: (id: string, updates: Partial<Subscription>) => {
        set(state => ({
          subscriptions: state.subscriptions.map(sub =>
            sub.id === id ? { ...sub, ...updates } : sub,
          ),
        }));
      },

      deleteSubscription: (id: string) => {
        set(state => ({
          subscriptions: state.subscriptions.filter(sub => sub.id !== id),
        }));
      },

      updateSettings: (updates: Partial<AppSettings>) => {
        set(state => ({
          settings: { ...state.settings, ...updates },
        }));
      },

      getActiveSubscriptions: () => {
        const { subscriptions } = get();
        return subscriptions.filter(sub => sub.isActive);
      },

      getMonthlyTotal: () => {
        const { subscriptions, settings } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { exchangeRates, currency } = settings;

        return subscriptions
          .filter(sub => {
            if (!sub.isActive) return false;
            const startDate = new Date(sub.startDate);
            startDate.setHours(0, 0, 0, 0);
            return startDate <= today;
          })
          .reduce((total, sub) => {
            const monthly = getMonthlyEquivalent(sub.price, sub.billingCycle, sub.sharedWith);
            const inJPY = monthly / (exchangeRates[sub.currency] ?? 1);
            return total + inJPY * (exchangeRates[currency] ?? 1);
          }, 0);
      },

      getYearlyTotal: () => {
        const { subscriptions, settings } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { exchangeRates, currency } = settings;

        return subscriptions
          .filter(sub => {
            if (!sub.isActive) return false;
            const startDate = new Date(sub.startDate);
            startDate.setHours(0, 0, 0, 0);
            return startDate <= today;
          })
          .reduce((total, sub) => {
            const monthly = getMonthlyEquivalent(sub.price, sub.billingCycle, sub.sharedWith);
            const inJPY = monthly / (exchangeRates[sub.currency] ?? 1);
            return total + inJPY * (exchangeRates[currency] ?? 1) * 12;
          }, 0);
      },
    }),
    {
      name: 'subscriptions-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
