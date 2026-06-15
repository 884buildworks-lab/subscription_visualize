import notifee, { AndroidImportance, TimestampTrigger, TriggerType } from '@notifee/react-native';
import { Subscription } from '../types';

export async function requestPermissions(): Promise<boolean> {
  try {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= 1;
  } catch {
    return false;
  }
}

async function ensureChannel(): Promise<string> {
  const channelId = await notifee.createChannel({
    id: 'subscriptions',
    name: 'サブスクリプション通知',
    importance: AndroidImportance.HIGH,
  });
  return channelId;
}

export async function scheduleReminderNotification(subscription: Subscription): Promise<void> {
  if (!subscription.reminderDays || subscription.reminderDays <= 0) return;
  try {
    const channelId = await ensureChannel();
    const billingDate = new Date(subscription.nextBillingDate);
    const triggerDate = new Date(billingDate);
    triggerDate.setDate(triggerDate.getDate() - subscription.reminderDays);
    triggerDate.setHours(9, 0, 0, 0);

    if (triggerDate <= new Date()) return;

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: triggerDate.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        id: `reminder-${subscription.id}`,
        title: `${subscription.name}の請求が${subscription.reminderDays}日後に来ます`,
        body: `次回請求日: ${billingDate.toLocaleDateString('ja-JP')}`,
        android: { channelId, smallIcon: 'ic_notification' },
      },
      trigger,
    );
  } catch (e) {
    console.warn('scheduleReminderNotification error', e);
  }
}

export async function scheduleCancellationReminder(subscription: Subscription): Promise<void> {
  if (!subscription.cancellationReminder) return;
  try {
    const channelId = await ensureChannel();
    const reminderDate = new Date(subscription.cancellationReminder);
    reminderDate.setHours(9, 0, 0, 0);
    if (reminderDate <= new Date()) return;

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: reminderDate.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        id: `cancel-${subscription.id}`,
        title: `${subscription.name}の解約リマインダー`,
        body: '解約を忘れずに！',
        android: { channelId, smallIcon: 'ic_notification' },
      },
      trigger,
    );
  } catch (e) {
    console.warn('scheduleCancellationReminder error', e);
  }
}

export async function cancelNotification(subscriptionId: string): Promise<void> {
  try {
    await notifee.cancelNotification(`reminder-${subscriptionId}`);
    await notifee.cancelNotification(`cancel-${subscriptionId}`);
  } catch (e) {
    console.warn('cancelNotification error', e);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  try {
    await notifee.cancelAllNotifications();
  } catch (e) {
    console.warn('cancelAllNotifications error', e);
  }
}
