import React, { useState } from 'react';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonButton, IonInput, IonAvatar, IonSpinner } from '@ionic/react';
import { useAuth } from '../contexts/AuthContext';
import { useAvatar } from '../hooks/useAvatar';
import { useUserSettings } from '../hooks/useUserSettings';
import { useI18n } from '../i18n';

export const ProfileSettings: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const { t } = useI18n();
  const avatar = useAvatar(user?.uid);
  const settings = useUserSettings(user?.uid || undefined);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [uploading, setUploading] = useState(false);

  if (!user) return null;

  const handleSaveName = async () => {
    if (!displayName.trim()) return;
    await updateUserProfile({ displayName: displayName.trim() });
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { await avatar.upload({ file }); } finally { setUploading(false); }
  };

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardTitle>{t('profile.title', { default: 'Profile' })}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <IonItem lines="none">
          <IonAvatar slot="start">
            {avatar.isLoading ? <IonSpinner /> : (
              <img src={avatar.data || 'https://via.placeholder.com/80'} alt="avatar" />
            )}
          </IonAvatar>
          <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} id="avatarInput" />
          <IonButton onClick={() => document.getElementById('avatarInput')?.click()} disabled={uploading}>
            {uploading ? t('profile.uploading', { default: 'Uploading...' }) : t('profile.changeAvatar', { default: 'Change Avatar' })}
          </IonButton>
          {avatar.data && (
            <IonButton color="danger" onClick={() => avatar.remove()}>{t('profile.removeAvatar', { default: 'Remove' })}</IonButton>
          )}
        </IonItem>
        <IonItem>
          <IonLabel position="stacked">{t('profile.displayName', { default: 'Display Name' })}</IonLabel>
          <IonInput value={displayName} onIonChange={e => setDisplayName(e.detail.value!)} />
        </IonItem>
        <IonButton expand="block" onClick={handleSaveName} disabled={!displayName.trim()}>
          {t('profile.save', { default: 'Save' })}
        </IonButton>
        {settings.isLoading && <IonSpinner />}
      </IonCardContent>
    </IonCard>
  );
};
