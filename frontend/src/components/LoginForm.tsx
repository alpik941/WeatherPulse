import React, { useState } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, IonLabel, IonInput, IonButton, IonSpinner, IonText } from '@ionic/react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';

interface LoginFormProps {
  onSuccess?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const { signInEmail, signInGoogle, error, clearError } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setLoading(true);
    clearError();
    try {
      await signInEmail(email.trim(), password);
      onSuccess?.();
    } catch {
      // Error handled by context
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    clearError();
    try {
      await signInGoogle();
      onSuccess?.();
    } catch {
      // Error handled by context
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardTitle>{t('auth.login.title', { default: 'Вход' })}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}
        <form onSubmit={handleEmailLogin}>
          <IonItem>
            <IonLabel position="stacked">{t('auth.email', { default: 'Email' })}</IonLabel>
            <IonInput type="email" value={email} onIonInput={e => setEmail(e.detail.value!)} required />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">{t('auth.password', { default: 'Пароль' })}</IonLabel>
            <IonInput type="password" value={password} onIonInput={e => setPassword(e.detail.value!)} required />
          </IonItem>
          <IonButton expand="block" type="submit" disabled={loading} className="ion-margin-top">
            {loading ? <IonSpinner /> : t('auth.login.submit', { default: 'Войти' })}
          </IonButton>
        </form>
        <IonButton expand="block" fill="outline" onClick={handleGoogleLogin} disabled={loading} className="ion-margin-top">
          {t('auth.login.google', { default: 'Войти через Google' })}
        </IonButton>
        <IonButton expand="block" fill="clear" routerLink="/signup" disabled={loading} className="ion-margin-top">
          {t('auth.login.noAccount', { default: 'Нет аккаунта? Зарегистрироваться' })}
        </IonButton>
        <IonButton expand="block" fill="clear" routerLink="/forgot-password" disabled={loading}>
          {t('auth.login.forgot', { default: 'Забыли пароль?' })}
        </IonButton>
      </IonCardContent>
    </IonCard>
  );
};
