import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/react';
import { Sunrise, Sunset, Sun } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useI18n } from '../i18n';
import { Capacitor } from '@capacitor/core';

export interface SunTimesProps {
  sunrise?: string; // from API, like "07:12 AM"
  sunset?: string;  // from API, like "06:34 PM"
  tzOffsetMinutes?: number; // optional, if need adjust
}

function parseTimeLabel(label?: string) {
  if (!label) return '';
  // Format provided 12h label (e.g., "07:12 AM") into locale-specific time (respecting document language)
  const m = label.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return label;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = m[3]?.toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  const d = new Date();
  d.setHours(h, min, 0, 0);
  const lang = (typeof document !== 'undefined' && document?.documentElement?.lang) || undefined;
  return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
}

const SunCard = memo(({ sunrise, sunset }: SunTimesProps) => {
  const { t } = useI18n();
  const isAndroid = Capacitor.getPlatform?.() === 'android';

  const noon = useMemo(() => {
    // If both sunrise and sunset present, noon ~ midpoint.
    // Otherwise, default to 12:00.
    const toMinutes = (s?: string) => {
      if (!s) return null;
      const m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
      if (!m) return null;
      let h = parseInt(m[1], 10);
      const min = parseInt(m[2], 10);
      const ap = m[3]?.toUpperCase();
      if (ap === 'PM' && h < 12) h += 12;
      if (ap === 'AM' && h === 12) h = 0;
      return h * 60 + min;
    };
    const sr = toMinutes(sunrise);
    const ss = toMinutes(sunset);
    if (sr != null && ss != null) {
      const mid = Math.round((sr + ss) / 2);
      const hh = Math.floor(mid / 60);
      const mm = mid % 60;
      const d = new Date();
      d.setHours(hh, mm, 0, 0);
      const lang = (typeof document !== 'undefined' && document?.documentElement?.lang) || undefined;
      return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    }
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    const lang = (typeof document !== 'undefined' && document?.documentElement?.lang) || undefined;
    return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
  }, [sunrise, sunset]);

  return (
    <IonCard className="forecast-card" style={{ color: 'var(--main-text, #18181b)' }}>
      <IonCardHeader>
        <IonCardTitle style={{ color: 'var(--main-text, #18181b)' }}>{t('home.sun.title')}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent style={{ color: 'var(--main-text, #18181b)' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr 1fr', 
          gap: isAndroid ? '12px' : '16px',
          padding: isAndroid ? '8px 0' : '0'
        }}>
          {/* Sunrise */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            gap: isAndroid ? '8px' : '12px'
          }}>
            <Sunrise 
              style={{ 
                width: isAndroid ? 28 : 32, 
                height: isAndroid ? 28 : 32, 
                color: 'var(--ion-color-warning, #fbbf24)',
                flexShrink: 0
              }} 
            />
            <div style={{ 
              fontSize: isAndroid ? 15 : 16, 
              fontWeight: 600, 
              color: 'var(--main-text, #18181b)',
              textAlign: 'center'
            }}>
              {parseTimeLabel(sunrise)}
            </div>
            <div style={{ 
              fontSize: isAndroid ? 11 : 12, 
              color: 'var(--main-text, #18181b)', 
              opacity: 0.7,
              textAlign: 'center'
            }}>
              {t('home.sun.sunrise')}
            </div>
          </div>

          {/* Noon */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            gap: isAndroid ? '8px' : '12px'
          }}>
            <Sun 
              style={{ 
                width: isAndroid ? 28 : 32, 
                height: isAndroid ? 28 : 32, 
                color: 'var(--ion-color-warning, #fbbf24)',
                flexShrink: 0
              }} 
            />
            <div style={{ 
              fontSize: isAndroid ? 15 : 16, 
              fontWeight: 600, 
              color: 'var(--main-text, #18181b)',
              textAlign: 'center'
            }}>
              {noon}
            </div>
            <div style={{ 
              fontSize: isAndroid ? 11 : 12, 
              color: 'var(--main-text, #18181b)', 
              opacity: 0.7,
              textAlign: 'center'
            }}>
              {t('home.sun.noon')}
            </div>
          </div>

          {/* Sunset */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            gap: isAndroid ? '8px' : '12px'
          }}>
            <Sunset 
              style={{ 
                width: isAndroid ? 28 : 32, 
                height: isAndroid ? 28 : 32, 
                color: 'var(--ion-color-danger, #ef4444)',
                flexShrink: 0
              }} 
            />
            <div style={{ 
              fontSize: isAndroid ? 15 : 16, 
              fontWeight: 600, 
              color: 'var(--main-text, #18181b)',
              textAlign: 'center'
            }}>
              {parseTimeLabel(sunset)}
            </div>
            <div style={{ 
              fontSize: isAndroid ? 11 : 12, 
              color: 'var(--main-text, #18181b)', 
              opacity: 0.7,
              textAlign: 'center'
            }}>
              {t('home.sun.sunset')}
            </div>
          </div>
        </div>
      </IonCardContent>
    </IonCard>
  );
});

SunCard.displayName = 'SunCard';

export default SunCard;
