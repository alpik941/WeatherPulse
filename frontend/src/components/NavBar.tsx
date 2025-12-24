import { IonFooter, IonToolbar, IonButton } from '@ionic/react';
import { Home, Settings, Info } from 'lucide-react';
import { IonBadge } from '@ionic/react';
import { useMessaging } from '../hooks/useMessaging';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';

export default function NavBar() {
  const { t } = useI18n();
  const location = useLocation();
  const { unreadCount } = useMessaging();
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <IonFooter className="ion-no-border">
      <IonToolbar className="app-navbar">
        <div className="nav-content">
          {/* Home Button */}
          <IonButton
            fill="clear"
            routerLink="/"
            routerDirection="root"
            aria-label={t('nav.home')}
            className={`nav-button relative ${isActive('/') ? 'nav-active' : ''}`}
            aria-current={isActive('/') ? 'page' : undefined}
          >
            <div className={`hit-area`}>
              {/* Active Indicator */}
              {isActive('/') && (
                <div className="nav-indicator" />
              )}
              
              <Home className={`w-6 h-6 nav-icon`} />
              <span className={`nav-label`}>
                {t('nav.home')}
              </span>
            </div>
          </IonButton>

          {/* Settings Button */}
          <IonButton
            fill="clear"
            routerLink="/settings"
            routerDirection="root"
            aria-label={t('nav.settings')}
            className={`nav-button relative ${isActive('/settings') ? 'nav-active' : ''}`}
            aria-current={isActive('/settings') ? 'page' : undefined}
          >
            <div className={`hit-area`}>
              {/* Active Indicator */}
              {isActive('/settings') && (
                <div className="nav-indicator" />
              )}
              
              <div style={{ position: 'relative' }}>
                <Settings className={`w-6 h-6 nav-icon`} />
                {unreadCount > 0 && (
                  <IonBadge color="danger" style={{ position: 'absolute', top: -4, right: -10, fontSize: '0.6rem' }}>{unreadCount}</IonBadge>
                )}
              </div>
              <span className={`nav-label`}>
                {t('nav.settings')}
              </span>
            </div>
          </IonButton>

          {/* About Button */}
          <IonButton
            fill="clear"
            routerLink="/about"
            routerDirection="root"
            aria-label={t('nav.about')}
            className={`nav-button relative ${isActive('/about') ? 'nav-active' : ''}`}
            aria-current={isActive('/about') ? 'page' : undefined}
          >
            <div className={`hit-area`}>
              {/* Active Indicator */}
              {isActive('/about') && (
                <div className="nav-indicator" />
              )}
              
              <Info className={`w-6 h-6 nav-icon`} />
              <span className={`nav-label`}>
                {t('nav.about')}
              </span>
            </div>
          </IonButton>
        </div>
      </IonToolbar>
    </IonFooter>
  );
}
