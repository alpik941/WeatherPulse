import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton } from '@ionic/react';
import NavBar from '../components/NavBar';
import { useI18n } from '../i18n';

export default function About() {
  const { t } = useI18n();
  
  return (
  <IonPage className="about-page">
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('about.title')}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonCard>
          <IonCardContent className="ion-text-center">
            <h2>{t('about.appName')}</h2>
            <p>{t('about.description')}</p>
            <div className="ion-margin-top">
              <strong>{t('about.technologies')}</strong>
              <ul style={{ textAlign: 'left', marginTop: 10 }}>
                <li>Ionic + React</li>
                <li>TypeScript</li>
                <li>TailwindCSS</li>
                <li>React Query</li>
                <li>Leaflet Maps</li>
                <li>Capacitor</li>
              </ul>
            </div>
            <div className="ion-margin-top">
              <IonButton 
                href="https://www.weatherapi.com/" 
                target="_blank" 
                fill="outline"
              >
                {t('about.poweredBy')}
              </IonButton>
            </div>
            <p className="ion-margin-top" style={{ fontSize: '0.9rem', color: '#666' }}>
              {t('about.author')}
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
      <NavBar />
    </IonPage>
  );
}
