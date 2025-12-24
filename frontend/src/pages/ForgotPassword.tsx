import React from 'react';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/react';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { useI18n } from '../i18n';

export default function ForgotPassword(): React.ReactElement {
  const { t } = useI18n();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('auth.forgot.title', { default: 'Восстановление пароля' })}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <ForgotPasswordForm />
      </IonContent>
    </IonPage>
  );
}
