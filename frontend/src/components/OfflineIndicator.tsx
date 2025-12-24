import { IonChip, IonLabel } from '@ionic/react';
import { CloudOff, Wifi } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useI18n } from '../i18n';

// Mock hook for demo
const useOfflineData = () => {
  const [isOnline, setIsOnline] = useState(true);
  
  // Simulate going offline for demo
  useEffect(() => {
    const interval = setInterval(() => {
      setIsOnline(prev => !prev);
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  
  return { isOnline };
};

export default function OfflineIndicator() {
  const { t } = useI18n();
  const { isOnline } = useOfflineData();
  const [isVisible, setIsVisible] = useState(!isOnline);

  useEffect(() => {
    if (!isOnline) {
      setIsVisible(true);
    } else {
      // Delay hiding to show "Back online" message
      const timer = setTimeout(() => setIsVisible(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-20 right-4 z-[1000] animate-slide-in" role="status" aria-live="polite">
      <div className={`
        flex items-center gap-2 px-4 py-2 rounded-full
        backdrop-blur-xl border shadow-lg
        transition-all duration-300
        ${!isOnline 
          ? 'bg-orange-500/20 border-orange-500/50 shadow-orange-500/20' 
          : 'bg-green-500/20 border-green-500/50 shadow-green-500/20'
        }
      `}>
        {/* Animated Icon */}
        <div className="relative">
          {!isOnline ? (
            <>
              <CloudOff className="w-5 h-5 text-orange-400" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            </>
          ) : (
            <>
              <Wifi className="w-5 h-5 text-green-400" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </>
          )}
        </div>

        {/* Label */}
        <span className={`
          text-sm font-semibold
          ${!isOnline ? 'text-orange-100' : 'text-green-100'}
        `}>
          {!isOnline ? t('offline.offlineMode') : t('offline.backOnline')}
        </span>

        {/* Pulse Effect */}
        <div className={`
          absolute inset-0 rounded-full animate-ping opacity-20
          ${!isOnline ? 'bg-orange-500' : 'bg-green-500'}
        `} style={{ animationDuration: '2s' }} />
      </div>
    </div>
  );
}
