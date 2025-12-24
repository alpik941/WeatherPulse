import React, { useState } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, IonLabel, IonInput, IonButton, IonSpinner, IonText } from '@ionic/react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useI18n } from '../i18n';

export const ForgotPasswordForm: React.FC = () => {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardTitle>{t('auth.forgot.title', { default: 'Восстановление пароля' })}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}
        {success && (
          <IonText color="success">
            <p>{t('auth.forgot.success', { default: 'Письмо с инструкциями отправлено на ваш email' })}</p>
          </IonText>
        )}
        <form onSubmit={handleReset}>
          <IonItem>
            <IonLabel position="stacked">{t('auth.email', { default: 'Email' })}</IonLabel>
            <IonInput type="email" value={email} onIonInput={e => setEmail(e.detail.value!)} required />
          </IonItem>
          <IonButton expand="block" type="submit" disabled={loading || success} className="ion-margin-top">
            {loading ? <IonSpinner /> : t('auth.forgot.submit', { default: 'Отправить' })}
          </IonButton>
        </form>
        <IonButton expand="block" fill="clear" routerLink="/login" disabled={loading} className="ion-margin-top">
          {t('auth.forgot.backToLogin', { default: 'Вернуться ко входу' })}
        </IonButton>
      </IonCardContent>
    </IonCard>
  );
};
