import React, { useState } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, IonLabel, IonInput, IonButton, IonSpinner, IonText } from '@ionic/react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';

interface SignUpFormProps {
  onSuccess?: () => void;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({ onSuccess }) => {
  const { signUpEmail, error, clearError } = useAuth();
  const { t } = useI18n();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (!displayName.trim() || !email.trim() || !password) return;
    if (password !== confirmPassword) {
      setLocalError(t('auth.signup.passwordMismatch', { default: 'Пароли не совпадают' }));
      return;
    }
    if (password.length < 6) {
      setLocalError(t('auth.signup.passwordTooShort', { default: 'Пароль должен быть минимум 6 символов' }));
      return;
    }
    setLoading(true);
    clearError();
    try {
      await signUpEmail(email.trim(), password, displayName.trim());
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
        <IonCardTitle>{t('auth.signup.title', { default: 'Регистрация' })}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        {(error || localError) && (
          <IonText color="danger">
            <p>{localError || error}</p>
          </IonText>
        )}
        <form onSubmit={handleSignUp}>
          <IonItem>
            <IonLabel position="stacked">{t('auth.displayName', { default: 'Имя' })}</IonLabel>
            <IonInput value={displayName} onIonInput={e => setDisplayName(e.detail.value!)} required />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">{t('auth.email', { default: 'Email' })}</IonLabel>
            <IonInput type="email" value={email} onIonInput={e => setEmail(e.detail.value!)} required />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">{t('auth.password', { default: 'Пароль' })}</IonLabel>
            <IonInput type="password" value={password} onIonInput={e => setPassword(e.detail.value!)} required />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">{t('auth.confirmPassword', { default: 'Подтвердите пароль' })}</IonLabel>
            <IonInput type="password" value={confirmPassword} onIonInput={e => setConfirmPassword(e.detail.value!)} required />
          </IonItem>
          <IonButton expand="block" type="submit" disabled={loading} className="ion-margin-top">
            {loading ? <IonSpinner /> : t('auth.signup.submit', { default: 'Зарегистрироваться' })}
          </IonButton>
        </form>
        <IonButton expand="block" fill="clear" routerLink="/login" disabled={loading} className="ion-margin-top">
          {t('auth.signup.hasAccount', { default: 'Уже есть аккаунт? Войти' })}
        </IonButton>
      </IonCardContent>
    </IonCard>
  );
};
