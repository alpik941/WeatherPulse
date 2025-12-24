import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSpinner,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
} from '@ionic/react';
import { useUserCity } from '../hooks/useUserCity';
import { useUnits } from '../hooks/useUnits';
import { useCurrentWeather } from '../hooks/useCurrentWeather';
import { useWeatherAlerts } from '../hooks/useWeatherAlerts';
import { useForecast } from '../hooks/useForecast';
import NavBar from '../components/NavBar';
import WeatherWidget from '../components/WeatherWidget';
import SunCard from '../components/SunCard';
import HourlyStrip from '../components/HourlyStrip';
import { usePressureUnit } from '../hooks/usePressureUnit';
import { useI18n } from '../i18n';
import type { CurrentWeatherResponse, ForecastResponse, ForecastDay } from '../services/weather';
import { useState, useMemo } from 'react';

export default function Home() {
  const [city] = useUserCity();
  const [units] = useUnits();
  const { data, isLoading, error } = useCurrentWeather(city);
  const { data: alerts } = useWeatherAlerts(city);
  const requestedDays = 10;
  const { data: forecastData, isLoading: isForecastLoading, error: forecastError } = useForecast(city, requestedDays);

  const cd = data as CurrentWeatherResponse | undefined;
  const { t } = useI18n();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const temp = cd
    ? units === 'metric'
      ? `${cd.current.temp_c}\u00b0C`
      : `${cd.current.temp_f}\u00b0F`
    : '';
  const feels = cd
    ? units === 'metric'
      ? `${cd.current.feelslike_c}\u00b0C`
      : `${cd.current.feelslike_f}\u00b0F`
    : '';
  const wind = cd
    ? units === 'metric'
      ? `${cd.current.wind_kph} ${t('unit.kmh')}`
      : `${cd.current.wind_mph} ${t('unit.mph')}`
    : '';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const locale = document.documentElement.lang || 'en';
    return date.toLocaleDateString(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const getTemp = (tempC: number) => {
    return units === 'metric' ? `${tempC}°C` : `${(tempC * 9 / 5 + 32).toFixed(1)}°F`;
  };

  const [pressureUnit] = usePressureUnit();
  
  const formatPressure = () => {
    if (!cd) return '';
    const pref = pressureUnit || 'hpa';
    const pmb = cd.current.pressure_mb ?? null;
    if (!pmb) return '';
    if (pref === 'hpa') return `${Math.round(pmb)} hPa`;
    if (pref === 'mmhg') {
      const mm = pmb * 0.7500637554;
      return `${mm.toFixed(1)} mmHg`;
    }
    const inh = pmb * 0.0295289830714;
    return `${inh.toFixed(2)} inHg`;
  };

  const fd = forecastData as ForecastResponse | undefined;
  let dayForRec: ForecastDay | undefined = undefined;
  if (selectedDate && fd?.forecast?.forecastday) {
    dayForRec = fd.forecast.forecastday.find(d => d.date === selectedDate);
  } else if (fd?.forecast?.forecastday?.length) {
    dayForRec = fd.forecast.forecastday[0];
  }
  const rainChance = dayForRec?.day?.daily_chance_of_rain ?? 0;
  const tempCRef = dayForRec?.day?.maxtemp_c ?? null;
  const windKph = (dayForRec?.day as any)?.maxwind_kph ?? 0;
  const hasAlerts = Array.isArray(alerts) && alerts.length > 0 && (
    !selectedDate || alerts.some((a: any) => {
      const aDate = a.date || a.start || '';
      return typeof aDate === 'string' && aDate.includes(selectedDate);
    })
  );

  const getFishingRecommendation = () => {
    if (hasAlerts) return t('home.fishingAlertsCondition');
    if (windKph < 20 && rainChance < 40) return t('home.fishingGood');
    if (rainChance < 60) return t('home.fishingModerate');
    return t('home.fishingBad');
  };

  const getRoadsRecommendation = () => {
    return hasAlerts || rainChance > 70 ? t('home.roadsDangerous') : t('home.roadsNormal');
  };

  const getTourismRecommendation = () => {
    if (tempCRef !== null && tempCRef >= 10 && tempCRef <= 28 && rainChance < 30) {
      return t('home.tourismExcellent');
    }
    if (rainChance < 50) return t('home.tourismSuitable');
    return t('home.tourismNotRecommended');
  };

  const getPicnicRecommendation = () => {
    if (tempCRef !== null && tempCRef >= 12 && tempCRef <= 30 && rainChance < 40) {
      return t('home.picnicGood');
    }
    if (rainChance < 60) return t('home.picnicModerate');
    return t('home.picnicBad');
  };

  const getSportsRecommendation = () => {
    return rainChance < 40 && windKph < 30 ? t('home.sportsSuitable') : t('home.sportsCaution');
  };

  const sunTimes = useMemo(() => {
    const first = fd?.forecast?.forecastday?.[0] as ForecastDay | undefined;
    const sunrise = first?.astro?.sunrise;
    const sunset = first?.astro?.sunset;
    return { sunrise, sunset };
  }, [fd]);

  const hourlyPoints = useMemo(() => {
    const out: Array<{ time: string; temp_c: number; temp_f: number; icon: string; chance_of_rain?: number; condition?: string; wind_kph?: number; wind_mph?: number; wind_degree?: number; }> = [];
    if (!fd?.forecast?.forecastday?.length) return out;
    if (selectedDate) {
      const day = fd.forecast.forecastday.find(d => d.date === selectedDate);
      if (!day) return out;
      for (const h of day.hour) {
        out.push({
          time: h.time,
          temp_c: h.temp_c,
          temp_f: h.temp_f,
          icon: h.condition?.icon ?? '',
          chance_of_rain: h.chance_of_rain,
          condition: h.condition?.text,
          wind_kph: h.wind_kph,
          wind_mph: h.wind_mph,
          wind_degree: h.wind_degree,
        });
      }
      return out;
    }
    const now = Date.now();
    for (const d of fd.forecast.forecastday) {
      for (const h of d.hour) {
        const tms = new Date(h.time).getTime();
        if (tms >= now && out.length < 24) {
          out.push({
            time: h.time,
            temp_c: h.temp_c,
            temp_f: h.temp_f,
            icon: h.condition?.icon ?? '',
            chance_of_rain: h.chance_of_rain,
            condition: h.condition?.text,
            wind_kph: h.wind_kph,
            wind_mph: h.wind_mph,
            wind_degree: h.wind_degree,
          });
        }
      }
      if (out.length >= 24) break;
    }
    return out;
  }, [fd, selectedDate]);

  const hourlyScrollIndex = useMemo(() => {
    if (!hourlyPoints.length) return null;
    const now = new Date();
    if (selectedDate) {
      const sel = new Date(selectedDate + 'T00:00:00');
      const isToday = sel.toDateString() === now.toDateString();
      if (!isToday) {
        const idx = hourlyPoints.findIndex(h => new Date(h.time).getHours() === 12);
        return idx >= 0 ? idx : Math.floor(hourlyPoints.length / 2);
      }
    }
    let bestIdx = 0;
    let bestDelta = Number.POSITIVE_INFINITY;
    const nowTs = now.getTime();
    hourlyPoints.forEach((h, i) => {
      const dt = new Date(h.time).getTime();
      const delta = Math.abs(dt - nowTs);
      if (delta < bestDelta) { bestDelta = delta; bestIdx = i; }
    });
    return bestIdx;
  }, [hourlyPoints, selectedDate]);

  const hourlyActiveIndex = useMemo(() => {
    if (!hourlyPoints.length) return null;
    const now = new Date();
    if (selectedDate) {
      const sel = new Date(selectedDate + 'T00:00:00');
      if (sel.toDateString() !== now.toDateString()) return null;
    }
    let bestIdx = -1;
    let bestDelta = Number.POSITIVE_INFINITY;
    const nowTs = now.getTime();
    hourlyPoints.forEach((h, i) => {
      const dt = new Date(h.time).getTime();
      const delta = Math.abs(dt - nowTs);
      if (delta < bestDelta) { bestDelta = delta; bestIdx = i; }
    });
    return bestIdx >= 0 ? bestIdx : null;
  }, [hourlyPoints, selectedDate]);

  return (
    <IonPage className="home-page">
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('home.pageTitle')}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="ion-text-center">
          <WeatherWidget />
          {sunTimes && (sunTimes.sunrise || sunTimes.sunset) && (
            <div className="ion-margin" style={{ color: 'var(--main-text)' }}>
              <SunCard sunrise={sunTimes.sunrise} sunset={sunTimes.sunset} />
            </div>
          )}
          <h1 style={{ color: 'var(--main-text)' }}>{t('home.title', { city })}</h1>
          
          {isLoading && (
            <div className="ion-margin" style={{ color: 'var(--main-text)' }}>
              <IonSpinner />
              <p>{t('loading')}</p>
            </div>
          )}
          
          {error && (
            <div className="ion-margin" style={{ color: 'var(--main-text)' }}>
              <p style={{ color: 'red' }}>{t('error.loading')}</p>
            </div>
          )}
          
          {data && (
            <div className="ion-margin" style={{ color: 'var(--main-text)' }}>
              <img src={`https:${cd?.current.condition.icon}`} alt={cd?.current.condition.text ?? t('home.weatherIcon')} />
              <h2>{temp}</h2>
              <p>{cd?.current.condition.text}</p>
              <p>{t('home.feelsLike', { temp: feels })}</p>
              <p>{t('home.wind', { speed: wind })}</p>
              <p>{t('home.humidity', { value: cd?.current.humidity })}</p>
              <p>{t('home.pressure', { value: formatPressure() })}</p>
              
              {alerts && (alerts as unknown[]).length > 0 && (
                <div className="weather-alert" style={{ color: 'var(--main-text)' }}>
                  <strong>{t('home.alerts')}</strong>
                  {(alerts as unknown[]).map((a, i) => {
                    const alertObj = a as Record<string, unknown>;
                    const headline = String(alertObj.headline ?? '');
                    const desc = String(alertObj.desc ?? alertObj.description ?? '');
                    return (
                      <div key={i} className="alert-item">
                        <strong className="alert-headline">{headline}</strong>: <span className="alert-desc">{desc}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              {hourlyPoints.length > 0 && (
                <div className="ion-margin" style={{ color: 'var(--main-text)' }}>
                  <h3 className="ion-text-center" style={{ color: 'var(--main-text)' }}>
                    {selectedDate
                      ? t('home.hourlyTitleWithDate', { hours: hourlyPoints.length, date: formatDate(selectedDate) })
                      : t('home.hourlyTitle', { hours: hourlyPoints.length })}
                  </h3>
                  <div style={{ color: 'var(--main-text)' }}>
                    <HourlyStrip hours={hourlyPoints} scrollToIndex={hourlyScrollIndex} activeIndex={hourlyActiveIndex} />
                  </div>
                </div>
              )}

              <div className="ion-margin">
                <h3 className="ion-text-center">{t('home.forecastDays', { days: requestedDays })}</h3>

                {isForecastLoading && (
                  <div className="ion-text-center ion-margin">
                    <IonSpinner />
                    <p>{t('home.forecastLoading')}</p>
                  </div>
                )}

                {forecastError && (
                  <div className="ion-text-center ion-margin">
                    <p style={{ color: 'red' }}>{t('home.forecastError')}</p>
                  </div>
                )}

                {fd && (
                  <>
                    {fd.forecast.forecastday.length < requestedDays && (
                      <div className="ion-text-center ion-margin">
                        <p style={{ color: '#f0ad4e' }}>
                          {t('home.forecastLimited', { available: fd.forecast.forecastday.length, requested: requestedDays })}
                        </p>
                      </div>
                    )}

                    <div className="forecast-list-vertical">
                      {fd.forecast.forecastday.map((day: ForecastDay, idx: number) => (
                        <div
                          key={day.date}
                          onClick={() => setSelectedDate(prev => (prev === day.date ? null : day.date))}
                          className={`forecast-day-card${selectedDate === day.date ? ' selected' : ''}`}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '16px',
                            marginBottom: '12px',
                            cursor: 'pointer',
                            border: selectedDate === day.date ? '2px solid #1e40af' : '1px solid var(--glass-border, #e5e7eb)',
                            transition: 'all 0.2s',
                            color: 'var(--main-text)',
                          }}
                        >
                          <div style={{ minWidth: 56, textAlign: 'center' }}>
                            <div style={{ fontWeight: 600, fontSize: 17, color: selectedDate === day.date ? '#1e40af' : 'var(--main-text)' }}>
                              {formatDate(day.date)}
                            </div>
                            <img
                              src={`https:${day.day.condition.icon}`}
                              alt={day.day.condition.text}
                              style={{ width: 44, height: 44, margin: '8px auto' }}
                            />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 500, fontSize: 18, color: 'var(--main-text)' }}>{day.day.condition.text}</div>
                            <div style={{ display: 'flex', gap: '18px', marginTop: 6 }}>
                              <span style={{ color: '#1e40af', fontWeight: 600, fontSize: 17 }}>{getTemp(day.day.maxtemp_c)}</span>
                              <span style={{ color: 'var(--main-text)', fontSize: 16 }}>{getTemp(day.day.mintemp_c)}</span>
                              <span style={{ color: 'var(--main-text)', fontSize: 16 }}>{t('home.rain', { chance: day.day.daily_chance_of_rain })}</span>
                            </div>
                          </div>
                          {idx === 0 && <span style={{ fontSize: 12, color: '#22d3ee', fontWeight: 500, marginLeft: 8 }}>{t('home.today')}</span>}
                        </div>
                      ))}
                    </div>

                    <div className="ion-margin">
                      <h3 className="ion-text-center" style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>{t('home.recommendations')}</h3>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', justifyContent: 'center' }}>
                        <div className="recommendation-card" style={{ minWidth: 180, maxWidth: 220, flex: '1 1 180px', padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: 32, marginBottom: 8 }}>🎣</span>
                          <div style={{ fontWeight: 600, fontSize: 18 }} className="hour-temp">{t('home.fishing')}</div>
                          <div style={{ fontSize: 15, margin: '8px 0 2px 0' }} className="rec-main">{getFishingRecommendation()}</div>
                          <div style={{ fontSize: 13, opacity: 0.85 }} className="hour-time">{t('home.windLabel', { value: windKph, rain: rainChance })}</div>
                        </div>
                        <div className="recommendation-card" style={{ minWidth: 180, maxWidth: 220, flex: '1 1 180px', padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: 32, marginBottom: 8 }}>🚗</span>
                          <div style={{ fontWeight: 600, fontSize: 18 }} className="hour-temp">{t('home.roads')}</div>
                          <div style={{ fontSize: 15, margin: '8px 0 2px 0' }} className="rec-main">{getRoadsRecommendation()}</div>
                          <div style={{ fontSize: 13, opacity: 0.85 }} className="hour-time">{t('home.alertsLabel', { value: hasAlerts ? t('yes') : t('no') })}</div>
                        </div>
                        <div className="recommendation-card" style={{ minWidth: 180, maxWidth: 220, flex: '1 1 180px', padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: 32, marginBottom: 8 }}>🧳</span>
                          <div style={{ fontWeight: 600, fontSize: 18 }} className="hour-temp">{t('home.tourism')}</div>
                          <div style={{ fontSize: 15, margin: '8px 0 2px 0' }} className="rec-main">{getTourismRecommendation()}</div>
                          <div style={{ fontSize: 13, opacity: 0.85 }} className="hour-time">{t('home.tempLabel', { temp: tempCRef !== null ? `${tempCRef}°C` : '—' })}</div>
                        </div>
                        <div className="recommendation-card" style={{ minWidth: 180, maxWidth: 220, flex: '1 1 180px', padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: 32, marginBottom: 8 }}>🌳</span>
                          <div style={{ fontWeight: 600, fontSize: 18 }} className="hour-temp">{t('home.picnic')}</div>
                          <div style={{ fontSize: 15, margin: '8px 0 2px 0' }} className="rec-main">{getPicnicRecommendation()}</div>
                          <div style={{ fontSize: 13, opacity: 0.85 }} className="hour-time">{t('home.rainLabel', { rain: rainChance })}</div>
                        </div>
                        <div className="recommendation-card" style={{ minWidth: 180, maxWidth: 220, flex: '1 1 180px', padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: 32, marginBottom: 8 }}>🏃‍♂️</span>
                          <div style={{ fontWeight: 600, fontSize: 18 }} className="hour-temp">{t('home.sports')}</div>
                          <div style={{ fontSize: 15, margin: '8px 0 2px 0' }} className="rec-main">{getSportsRecommendation()}</div>
                          <div style={{ fontSize: 13, opacity: 0.85 }} className="hour-time">{t('home.windLabel', { value: windKph, rain: rainChance })}</div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </IonContent>
      <NavBar />
    </IonPage>
  );
}
