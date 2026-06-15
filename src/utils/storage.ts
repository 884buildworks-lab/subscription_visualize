import AsyncStorage from '@react-native-async-storage/async-storage';
import { Subscription, AppSettings } from '../types';

export async function saveData<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('saveData error', e);
  }
}

export async function loadData<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn('loadData error', e);
    return null;
  }
}

export async function exportAllData(
  subscriptions: Subscription[],
  settings: AppSettings,
): Promise<string> {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    subscriptions,
    settings,
  };
  return JSON.stringify(data, null, 2);
}

export async function importData(json: string): Promise<{ subscriptions: Subscription[]; settings: AppSettings }> {
  const data = JSON.parse(json);
  if (!data.subscriptions || !data.settings) {
    throw new Error('無効なデータ形式です');
  }
  return {
    subscriptions: data.subscriptions as Subscription[],
    settings: data.settings as AppSettings,
  };
}
