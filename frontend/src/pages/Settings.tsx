import React, { useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonButton,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonItem,
  IonCard,
  IonCardContent,
  IonToggle,
} from '@ionic/react';
import { useUserCity } from '../hooks/useUserCity';
import { useUnits } from '../hooks/useUnits';
import { useNotifications } from '../hooks/useNotifications';
import NavBar from '../components/NavBar';
import { useTheme } from '../hooks/useTheme';
import { useLanguage } from '../hooks/useLanguage';
import Flag from '../components/Flag';
import { useI18n } from '../i18n';
import type { Theme } from '../hooks/useTheme';
import type { Language } from '../hooks/useLanguage';
import type { PressureUnit } from '../hooks/usePressureUnit';
import { usePressureUnit } from '../hooks/usePressureUnit';
import { ProfileSettings } from '../components/ProfileSettings';
import { useMessaging } from '../hooks/useMessaging';

export default function Settings(): React.ReactElement {
  const [city, setCity] = useUserCity();
  const [input, setInput] = useState<string>(city ?? '');
  const [units, setUnits] = useUnits();
  const { isEnabled, enableNotifications, disableNotifications } = useNotifications();
  const [theme, setTheme] = useTheme();
  const [language, setLanguage] = useLanguage();
  const [pressureUnit, setPressureUnit] = usePressureUnit();
  const { t } = useI18n();
  const messaging = useMessaging();

  const handleSave = () => {
    const trimmed = input?.trim();
    if (trimmed) {
      setCity(trimmed);
      try {
        void window.navigator?.vibrate?.(50);
      } catch {}
      alert(t('settings.citySaved'));
    }
  };

  const handleNotificationToggle = (enabled: boolean) => {
    if (enabled) enableNotifications();
    else disableNotifications();
  };

  return (
    <IonPage className="settings-page">
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('settings.title')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <ProfileSettings />
        {messaging.permissionDenied && (
          <IonCard>
            <IonCardContent>
              <h2>{t('settings.notifications')}</h2>
              <p>{t('settings.receiveMorning')}</p>
              <IonButton disabled={messaging.loading} onClick={() => messaging.requestPermissionAndToken()}>
                {messaging.loading ? t('loading') : t('settings.enableNotifications', { default: 'Включить уведомления' })}
              </IonButton>
            </IonCardContent>
          </IonCard>
        )}
        <IonCard>
          <IonCardContent>
            <h2>{t('settings.city')}</h2>
            <IonItem>
              <IonInput
                value={input}
                onIonChange={(e) => setInput((e.detail.value ?? '') as string)}
                placeholder={t('settings.city')}
              />
            </IonItem>
            <IonButton expand="block" onClick={handleSave} className="ion-margin-top">
              {t('settings.save')}
            </IonButton>
            <p>
              {t('settings.currentCity', { city })}
            </p>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardContent>
            <h2>{t('settings.theme')}</h2>
            <IonSegment value={theme} onIonChange={(e: CustomEvent) => {
              const v = e.detail.value as string;
              if (v === 'light' || v === 'dark' || v === 'system') setTheme(v as Theme);
            }}>
              <IonSegmentButton value="light">
                <IonLabel>{t('settings.theme.light')}</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="dark">
                <IonLabel>{t('settings.theme.dark')}</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="system">
                <IonLabel>{t('settings.theme.system')}</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardContent>
            <h2>{t('settings.language')}</h2>
            <IonSegment 
              value={language} 
              scrollable={true}
              onIonChange={(e: CustomEvent) => {
                const v = e.detail.value as string;
                const allowed = ['auto','en','ru','tr','de','es','fr','ar','fa','it'];
                if (allowed.includes(v)) setLanguage(v as Language);
              }}
            >
              <IonSegmentButton value="auto">
                <IonLabel>
                  <Flag code="auto" size={18} /> {t('settings.language.auto')}
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="ru">
                <IonLabel><Flag code="ru" size={18} /> Русский</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="en">
                <IonLabel><Flag code="en" size={18} /> English</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="tr">
                <IonLabel><Flag code="tr" size={18} /> Türkçe</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="de">
                <IonLabel><Flag code="de" size={18} /> Deutsch</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="es">
                <IonLabel><Flag code="es" size={18} /> Español</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="fr">
                <IonLabel><Flag code="fr" size={18} /> Français</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="ar">
                <IonLabel><Flag code="ar" size={18} /> العربية</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="fa">
                <IonLabel><Flag code="fa" size={18} /> فارسی</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="it">
                <IonLabel><Flag code="it" size={18} /> Italiano</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardContent>
            <h2>{t('settings.units')}</h2>
            <IonSegment value={units} onIonChange={(e) => setUnits(e.detail.value as 'metric' | 'imperial')}>
              <IonSegmentButton value="metric">
                <IonLabel>{t('settings.units.metric')}</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="imperial">
                <IonLabel>{t('settings.units.imperial')}</IonLabel>
              </IonSegmentButton>
            </IonSegment>

            <div style={{ marginTop: 12 }}>
              <h3>{t('settings.pressure')}</h3>
              <IonSegment value={pressureUnit} onIonChange={(e: CustomEvent) => {
                const v = e.detail.value as string;
                if (v === 'hpa' || v === 'mmhg' || v === 'inhg') setPressureUnit(v as PressureUnit);
              }}>
                <IonSegmentButton value="hpa">
                  <IonLabel>hPa</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="mmhg">
                  <IonLabel>mmHg</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="inhg">
                  <IonLabel>inHg</IonLabel>
                </IonSegmentButton>
              </IonSegment>
            </div>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardContent>
            <h2>{t('settings.notifications')}</h2>
            <IonItem>
              <IonLabel>
                <h3>{t('settings.dailyNotifications')}</h3>
                <p>{t('settings.receiveMorning')}</p>
              </IonLabel>
              <IonToggle checked={isEnabled} onIonChange={(e) => handleNotificationToggle(e.detail.checked)} />
            </IonItem>
          </IonCardContent>
        </IonCard>
      </IonContent>
      <NavBar />
    </IonPage>
  );
}
