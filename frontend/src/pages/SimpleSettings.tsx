import React from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
} from '@ionic/react';
import { useI18n } from '../i18n';

export default function SimpleSettings(): React.ReactElement {
  const { t } = useI18n();
  return (
    <IonPage className="settings-page" aria-labelledby="simple-settings-title">
      <IonHeader>
        <IonToolbar>
          <IonTitle id="simple-settings-title">{t('simpleSettings.title')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h1>{t('simpleSettings.heading')}</h1>
        <p>{t('simpleSettings.purpose')}</p>
        <p>{t('simpleSettings.structureWorks')}</p>
        <p>{t('simpleSettings.loaded')}</p>
      </IonContent>
    </IonPage>
  );
}
