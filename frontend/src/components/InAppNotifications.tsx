import React, { useEffect, useState } from 'react';
import { IonToast } from '@ionic/react';
import { useMessaging } from '../hooks/useMessaging';

export const InAppNotifications: React.FC = () => {
  const { notifications, markAllRead } = useMessaging();
  const [open, setOpen] = useState(false);
  const latest = notifications[0];

  useEffect(() => {
    if (latest && !latest.read) {
      setOpen(true);
    }
  }, [latest]);

  return (
    <IonToast
      isOpen={open}
      onDidDismiss={() => { setOpen(false); markAllRead(); }}
      message={latest ? `${latest.title || ''} ${latest.body || ''}`.trim() : ''}
      duration={4000}
      position="top"
      buttons={[{ text: 'OK', role: 'cancel' }]}
    />
  );
};
