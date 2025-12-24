import { memo, useEffect, useState, useCallback } from 'react';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/react';
import { Droplets, Wind, Gauge, ThermometerSun } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { useUserCity } from '../hooks/useUserCity';
import { useUnits } from '../hooks/useUnits';
import { usePressureUnit } from '../hooks/usePressureUnit';
import { useCurrentWeather } from '../hooks/useCurrentWeather';
import { useI18n } from '../i18n';

const WeatherWidget = memo(() => {
  const [city] = useUserCity();
  const [units] = useUnits();
  const { data, isLoading, error } = useCurrentWeather(city);
  const { t } = useI18n();
  const [pressureUnit] = usePressureUnit();
  const [pressureText, setPressureText] = useState('');
  const isAndroid = Capacitor.getPlatform?.() === 'android';

  const cd = data;

  const computePressureText = useCallback(() => {
    const pmb = cd?.current?.pressure_mb ?? null;
    if (!pmb) return '';
    if (pressureUnit === 'hpa') return `${Math.round(pmb)} hPa`;
    if (pressureUnit === 'mmhg') return `${(pmb * 0.7500637554).toFixed(1)} mmHg`;
    return `${(pmb * 0.0295289830714).toFixed(2)} inHg`;
  }, [pressureUnit, cd]);

  const temp = cd ? (units === 'metric' ? `${cd.current.temp_c}°` : `${cd.current.temp_f}°`) : '';
  const feels = cd ? (units === 'metric' ? `${cd.current.feelslike_c}°` : `${cd.current.feelslike_f}°`) : '';
  const wind = cd ? (units === 'metric' ? `${cd.current.wind_kph}` : `${cd.current.wind_mph}`) : '';
  const windUnit = units === 'metric' ? t('unit.kmh') : t('unit.mph');

  useEffect(() => {
    setPressureText(computePressureText());
  }, [computePressureText]);

  if (error) {
    return (
      <div className="ion-margin">
        <div className="weather-alert">
          <strong>{t('error.loading')}</strong>
        </div>
      </div>
    );
  }

  return (
  <div className="ion-margin" style={{ color: 'var(--main-text)' }}>
      <IonCard className="forecast-card">
        <IonCardHeader>
          <IonCardTitle style={{ color: 'var(--main-text)' }}>
            {city}
            <span className="text-sm" style={{ marginLeft: 8, color: 'var(--main-text)' }}>
              {new Date().toLocaleDateString(document.documentElement.lang || 'en', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          {isLoading && (
            <div className="ion-text-center">
              <div className="animate-pulse" style={{ height: 96 }} />
            </div>
          )}

          {!isLoading && data && (
            isAndroid ? (
              // Android-specific compact layout
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Top row: Icon + Temperature + Condition */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src={`https:${cd?.current.condition.icon}`}
                    alt={cd?.current.condition.text || t('home.weatherIcon')}
                    style={{ width: 64, height: 64, flexShrink: 0 }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span style={{ fontSize: 32, lineHeight: 1, fontWeight: 700, color: 'var(--main-text)' }}>{temp}</span>
                    <span style={{ marginTop: 4, fontSize: 14, fontWeight: 500, color: 'var(--main-text)', opacity: 0.9 }}>{cd?.current.condition.text}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, color: 'var(--main-text)', opacity: 0.8 }}>
                      <ThermometerSun className="w-4 h-4" style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: 12 }}>{t('home.feelsLike', { temp: feels })}</span>
                    </div>
                  </div>
                </div>
                
                {/* Bottom row: Metrics in 3 columns */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, paddingTop: 8, borderTop: '1px solid var(--ion-color-step-150, #d7d8da)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <Droplets className="w-4 h-4" style={{ color: 'var(--ion-color-primary)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--main-text)', textAlign: 'center' }}>
                      {cd?.current.humidity ?? 0}%
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--main-text)', opacity: 0.7, textAlign: 'center' }}>{t('home.humidity', { value: '' }).replace(': %', '').replace(': 0%', '')}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <Wind className="w-4 h-4" style={{ color: 'var(--ion-color-primary)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--main-text)', textAlign: 'center' }}>
                      {wind} {windUnit}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--main-text)', opacity: 0.7, textAlign: 'center' }}>{t('home.wind', { speed: '' }).replace(': ', '')}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <Gauge className="w-4 h-4" style={{ color: 'var(--ion-color-primary)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--main-text)', textAlign: 'center', wordBreak: 'break-all' }}>
                      {pressureText}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--main-text)', opacity: 0.7, textAlign: 'center' }}>{t('home.pressure', { value: '' }).replace(': ', '')}</span>
                  </div>
                </div>
              </div>
            ) : (
              // Default layout (web/iOS)
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <img
                  src={`https:${cd?.current.condition.icon}`}
                  alt={cd?.current.condition.text || t('home.weatherIcon')}
                  style={{ width: 64, height: 64 }}
                />
                <div style={{ flex: 1, marginLeft: 16, textAlign: 'left' }}>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--main-text)' }}>{cd?.current.condition.text}</p>
                  <p style={{ margin: '4px 0', fontSize: 24, fontWeight: 700, color: 'var(--main-text)' }}>{temp}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--main-text)' }}>
                    <ThermometerSun className="w-4 h-4" />
                    <span style={{ fontSize: 12 }}>{t('home.feelsLike', { temp: feels })}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8, minWidth: 140, textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                    <Droplets className="w-4 h-4" />
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--main-text)' }}>
                      {t('home.humidity', { value: cd?.current.humidity ?? 0 })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                    <Wind className="w-4 h-4" />
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--main-text)' }}>
                      {t('home.wind', { speed: `${wind} ${windUnit}` })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                    <Gauge className="w-4 h-4" />
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--main-text)' }}>
                      {t('home.pressure', { value: pressureText })}
                    </span>
                  </div>
                </div>
              </div>
            )
          )}
        </IonCardContent>
      </IonCard>
    </div>
  );
});

WeatherWidget.displayName = 'WeatherWidget';

export default WeatherWidget;
