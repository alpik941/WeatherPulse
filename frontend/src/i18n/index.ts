import { useMemo } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { allTranslations } from './translations_full';

// Base English + Russian + Turkish inline set combined with extended sets.
// We preserve the same structure as legacy implementation for minimal migration friction.

type Vars = Record<string, string | number | undefined>;

const translations: Record<string, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.settings': 'Settings',
    'nav.about': 'About',
    'home.pageTitle': 'Home',
    'settings.title': 'Settings',
    'settings.city': 'Choose city',
    'settings.save': 'Save city',
    'settings.currentCity': 'Current city: {city}',
    'settings.theme': 'Theme',
    'settings.theme.light': 'Light',
    'settings.theme.dark': 'Dark',
    'settings.theme.system': 'System',
    'settings.language': 'Language',
    'settings.language.auto': 'Auto',
    'settings.units': 'Units',
    'settings.units.metric': '°C, km/h',
    'settings.units.imperial': '°F, mph',
    'settings.pressure': 'Pressure units',
    'settings.notifications': 'Notifications',
    'settings.dailyNotifications': 'Daily notifications',
    'settings.receiveMorning': 'Receive morning weather forecast',
    'settings.citySaved': 'City saved',
    'home.today': 'Today',
    'home.weatherIcon': 'Weather icon',
    'unit.kmh': 'km/h',
    'unit.mph': 'mph',
    'home.title': 'Weather in {city}',
    'home.feelsLike': 'Feels like: {temp}',
    'home.wind': 'Wind: {speed}',
    'home.humidity': 'Humidity: {value}%',
    'home.pressure': 'Pressure: {value}',
    'home.alerts': 'Alerts:',
    'home.forecastDays': 'Forecast for {days} days',
    'home.forecastLoading': 'Loading forecast...',
    'home.forecastError': 'Error loading forecast',
    'home.forecastLimited': 'Showing {available} of {requested} days — data provider limitation.',
    'home.max': 'Max: {temp}',
    'home.min': 'Min: {temp}',
    'home.rain': 'Rain: {chance}%',
    'home.recommendations': 'Recommendations',
    'home.fishing': 'Fishing',
    'home.fishingGood': 'Good',
    'home.fishingModerate': 'Moderate',
    'home.fishingBad': 'Bad',
    'home.fishingAlertsCondition': 'Poor conditions (alerts)',
    'home.conditionLabel': 'Condition: {value}',
    'home.windLabel': 'Wind: {value} km/h · Rain: {rain}%',
    'home.roads': 'Road conditions',
    'home.roadsDangerous': 'Dangerous',
    'home.roadsNormal': 'Normal',
    'home.alertsLabel': 'Alerts: {value}',
    'home.tourism': 'Tourism',
    'home.tourismExcellent': 'Excellent',
    'home.tourismSuitable': 'Suitable',
    'home.tourismNotRecommended': 'Not recommended',
    'home.tempLabel': 'Temp.: {temp}',
    'home.picnic': 'Picnic',
    'home.picnicGood': 'Good',
    'home.picnicModerate': 'Moderate',
    'home.picnicBad': 'Bad',
    'home.rainLabel': 'Rain: {rain}%',
    'home.sports': 'Sports',
    'home.sportsSuitable': 'Suitable',
    'home.sportsCaution': 'Caution',
    'loading': 'Loading...',
    'error.loading': 'Error loading data',
    'yes': 'Yes',
    'no': 'No',
    'widget.loading': 'Loading...',
    'widget.noData': 'No data',
    'about.title': 'About',
    'about.appName': 'WeatherApp',
    'about.description': 'Modern cross-platform app for viewing current weather, 7-day forecast, air quality and weather alerts.',
    'about.technologies': 'Technologies:',
    'about.poweredBy': 'Powered by WeatherAPI',
    'about.author': 'Author: Your Name • 2025',
    'home.sun.title': 'Sun',
    'home.sun.sunrise': 'Sunrise',
    'home.sun.noon': 'Noon',
    'home.sun.sunset': 'Sunset',
    'hourly.aria': 'Hourly forecast',
    'hourly.chanceOfRain': 'Chance of rain',
    'hourly.wind': 'Wind speed and direction',
    'errorBoundary.title': 'Something went wrong',
    'errorBoundary.description': 'An error occurred: {message}',
    'errorBoundary.retry': 'Try again',
    'offline.offlineMode': 'Offline Mode',
    'offline.backOnline': 'Back Online',
    'simpleSettings.title': 'Settings (Debug)',
    'simpleSettings.heading': 'Simple Settings Page',
    'simpleSettings.purpose': 'This page is created to debug app crashes.',
    'simpleSettings.structureWorks': 'If you see this text, the main structure works.',
    'simpleSettings.loaded': 'SimpleSettings component loaded successfully!',
    'skeleton.examples.title': 'Skeleton Loader Examples',
    'skeleton.examples.widget': 'Weather Widget Skeleton',
    'skeleton.examples.hourly': 'Hourly Strip Skeleton',
    'skeleton.examples.cards': 'Forecast Cards Skeleton',
    'skeleton.examples.text': 'Text Skeletons',
  },
  ...allTranslations
};

function format(template: string, vars?: Vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

export function useI18n() {
  const [lang] = useLanguage();

  const t = useMemo(() => {
    return (key: string, vars?: Vars) => {
      let effective: string = lang as string;
      if (effective === 'auto') {
        let detectedLang = 'en';
        try {
          const nav = navigator?.language || (navigator as any)?.userLanguage;
          if (nav && typeof nav === 'string') {
            detectedLang = nav.slice(0, 2);
          }
        } catch {}
        effective = detectedLang;
      }
      const dict = translations[effective] || translations[effective.slice(0,2)] || translations.en;
      const template = dict[key] || translations.en[key] || key;
      return format(template, vars);
    };
  }, [lang]);

  return { t };
}
