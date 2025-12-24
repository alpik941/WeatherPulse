import React from 'react';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/react';
import { SignUpForm } from '../components/SignUpForm';
import { useHistory } from 'react-router-dom';
import { useI18n } from '../i18n';

export default function SignUp(): React.ReactElement {
  const history = useHistory();
  const { t } = useI18n();

  const handleSuccess = () => {
    history.push('/');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('auth.signup.title', { default: 'Регистрация' })}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <SignUpForm onSuccess={handleSuccess} />
      </IonContent>
    </IonPage>
  );
}
