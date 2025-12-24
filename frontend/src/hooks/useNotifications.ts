import { useEffect, useState } from 'react';
import { NotificationService } from '../services/notifications';

export function useNotifications() {
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    NotificationService.init();
    try {
      const enabled = localStorage.getItem('notifications-enabled') === 'true';
      setIsEnabled(enabled);
    } catch (error) {
      console.warn('Failed to get notifications setting from localStorage:', error);
    }
  }, []);

  const enableNotifications = async () => {
    try {
      await NotificationService.init();
      try {
        localStorage.setItem('notifications-enabled', 'true');
      } catch (storageError) {
        console.warn('Failed to save notifications setting:', storageError);
      }
      setIsEnabled(true);
    } catch (error) {
      console.error('Failed to enable notifications:', error);
    }
  };

  const disableNotifications = () => {
    try {
      localStorage.setItem('notifications-enabled', 'false');
    } catch (error) {
      console.warn('Failed to save notifications setting:', error);
    }
    setIsEnabled(false);
  };

  return {
    isEnabled,
    enableNotifications,
    disableNotifications
  };
}
