import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export class NotificationService {
  static async init() {
    if (!Capacitor.isNativePlatform()) return;

    try {
      await LocalNotifications.requestPermissions();
      console.log('Local notifications initialized successfully');
    } catch (error) {
      console.warn('Failed to request local notifications permissions:', error);
    }
  }

  static async scheduleWeatherAlert(title: string, body: string, delay: number = 0) {
    await LocalNotifications.schedule({
      notifications: [
        {
          title,
          body,
            id: Date.now(),
          schedule: { at: new Date(Date.now() + delay * 1000) },
          sound: undefined,
          attachments: undefined,
          actionTypeId: "",
          extra: null
        }
      ]
    });
  }

  static async scheduleDailyWeatherNotification(city: string) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(8, 0, 0, 0);

    await LocalNotifications.schedule({
      notifications: [
        {
          title: 'Прогноз погоды',
          body: `Доброе утро! Проверьте погоду в ${city}`,
          id: 1,
          schedule: { at: tomorrow, repeats: true },
          sound: undefined,
          attachments: undefined,
          actionTypeId: "",
          extra: null
        }
      ]
    });
  }
}
