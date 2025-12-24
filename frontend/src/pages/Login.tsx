import React from 'react';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/react';
import { LoginForm } from '../components/LoginForm';
import { useHistory } from 'react-router-dom';
import { useI18n } from '../i18n';

export default function Login(): React.ReactElement {
  const history = useHistory();
  const { t } = useI18n();

  const handleSuccess = () => {
    history.push('/');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('auth.login.title', { default: 'Вход' })}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <LoginForm onSuccess={handleSuccess} />
      </IonContent>
    </IonPage>
  );
}
