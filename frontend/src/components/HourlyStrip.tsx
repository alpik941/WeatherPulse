import React, { memo, useEffect, useMemo, useRef } from 'react';
import { Droplets } from 'lucide-react';
import { useUnits } from '../hooks/useUnits';
import { useI18n } from '../i18n';

export type HourPoint = {
  time: string;
  temp_c: number;
  temp_f: number;
  icon: string;
  chance_of_rain?: number;
  condition?: string;
  wind_kph?: number;
  wind_mph?: number;
  wind_degree?: number;
};

interface Props {
  hours: HourPoint[];
  scrollToIndex?: number | null;
  activeIndex?: number | null;
}

const HourlyStrip = memo(({ hours = [], scrollToIndex, activeIndex }: Props) => {
  const [units] = useUnits();
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const prepared = useMemo(() => {
    const toCompass = (deg?: number) => {
      if (typeof deg !== 'number' || isNaN(deg)) return undefined;
      const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
      const idx = Math.round(deg / 22.5) % 16;
      return dirs[idx];
    };
    return hours.map((h) => {
      const dt = new Date(h.time);
      const lang = (typeof document !== 'undefined' && document?.documentElement?.lang) || undefined;
      const label = dt.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
      const temp = units === 'metric' ? `${Math.round(h.temp_c)}°` : `${Math.round(h.temp_f)}°`;
      const iconUrl = h.icon?.startsWith('http') ? h.icon : `https:${h.icon}`;
      const rain = typeof h.chance_of_rain === 'number' ? Math.max(0, Math.min(100, h.chance_of_rain)) : undefined;
      const windVal = units === 'metric' ? h.wind_kph : h.wind_mph;
      const windUnit = units === 'metric' ? t('unit.kmh') : t('unit.mph');
      const bearing = typeof h.wind_degree === 'number' ? h.wind_degree : undefined;
      const compass = toCompass(bearing);
      return { label, temp, iconUrl, rain, condition: h.condition, windVal, windUnit, bearing, compass };
    });
  }, [hours, units]);

  useEffect(() => {
    if (typeof scrollToIndex === 'number' && scrollToIndex >= 0) {
      const el = containerRef.current?.querySelectorAll('.hourly-card')?.[scrollToIndex] as HTMLElement | undefined;
      el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }, [scrollToIndex, hours]);

  if (!hours?.length) return null;

  return (
    <div className="w-full py-2 px-4">
      <div ref={containerRef} className="forecast-list scrollbar-hide" role="list" aria-label={t('hourly.aria')}>
        {prepared.map((h, idx) => {
          const isActive = typeof activeIndex === 'number' && activeIndex === idx;
          return (
            <div
              key={idx}
              className={`forecast-card hourly-card flex-shrink-0 snap-start ${isActive ? 'selected' : ''}`}
              role="listitem"
              aria-current={isActive ? 'true' : undefined}
            >
              <div className="hour-time">{h.label}</div>
              <img src={h.iconUrl} alt={t('home.weatherIcon', { condition: h.condition || '' })} className="hour-icon" />
              <div className="hour-temp">{h.temp}</div>

              <div className="chips">
                {typeof h.rain === 'number' && h.rain > 0 && (
                  <div className="rain-chip" aria-label={t('hourly.chanceOfRain')}>
                    <Droplets className="icon" />
                    <span>{h.rain}%</span>
                  </div>
                )}
                {typeof (h as any).windVal === 'number' && (
                  <div className="wind-chip" aria-label={t('hourly.wind')}>
                    <span>{Math.round((h as any).windVal)} {(h as any).windUnit}</span>
                    {(h as any).compass && (
                      <span className="compass">{(h as any).compass}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

HourlyStrip.displayName = 'HourlyStrip';

export default HourlyStrip;
