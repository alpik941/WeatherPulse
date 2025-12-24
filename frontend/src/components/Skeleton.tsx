import { useI18n } from '../i18n';
export default function Skeleton({ 
  width = "100%", 
  height = 24,
  variant = "rounded",
  className = ""
}: { 
  width?: string | number;
  height?: number;
  variant?: "text" | "rounded" | "circular" | "rectangular";
  className?: string;
}) {
  
  const getVariantClasses = () => {
    switch(variant) {
      case "text":
        return "rounded";
      case "circular":
        return "rounded-full";
      case "rectangular":
        return "rounded-none";
      case "rounded":
      default:
        return "rounded-xl";
    }
  };

  return (
    <div
      className={`
        relative overflow-hidden
        bg-gradient-to-r from-white/5 via-white/10 to-white/5
        ${getVariantClasses()}
        ${className}
      `}
      style={{ 
        width: typeof width === 'number' ? `${width}px` : width, 
        height: `${height}px` 
      }}
    >
      {/* Shimmer Effect */}
      <div 
        className="absolute inset-0 -translate-x-full animate-shimmer"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)',
        }}
      />
    </div>
  );
}

// Example usage component
export function SkeletonExamples() {
  // Demo-only examples; localize headings
  const { t } = useI18n();
  return (
    <div className="p-8 space-y-8 bg-gradient-to-br from-slate-900 to-slate-800 min-h-screen">
      <h2 className="text-2xl font-bold text-white mb-6">{t('skeleton.examples.title')}</h2>
      
      {/* Weather Widget Skeleton */}
      <div className="space-y-4">
        <h3 className="text-lg text-white/80">{t('skeleton.examples.widget')}</h3>
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton width={80} height={80} variant="circular" />
            <div className="flex-1 space-y-3">
              <Skeleton width="60%" height={32} />
              <Skeleton width="40%" height={20} />
              <Skeleton width="80%" height={16} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Skeleton height={80} />
            <Skeleton height={80} />
            <Skeleton height={80} />
          </div>
        </div>
      </div>

      {/* Hourly Strip Skeleton */}
      <div className="space-y-4">
        <h3 className="text-lg text-white/80">{t('skeleton.examples.hourly')}</h3>
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-20">
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 space-y-3">
                <Skeleton width="100%" height={16} variant="text" />
                <Skeleton width={48} height={48} variant="circular" className="mx-auto" />
                <Skeleton width="100%" height={20} />
                <Skeleton width="100%" height={40} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Card List Skeleton */}
      <div className="space-y-4">
        <h3 className="text-lg text-white/80">{t('skeleton.examples.cards')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 space-y-4">
              <Skeleton width="50%" height={24} />
              <div className="flex items-center gap-4">
                <Skeleton width={64} height={64} variant="circular" />
                <div className="flex-1 space-y-2">
                  <Skeleton width="80%" height={20} />
                  <Skeleton width="60%" height={16} />
                  <Skeleton width="70%" height={16} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Text Skeletons */}
      <div className="space-y-4">
        <h3 className="text-lg text-white/80">{t('skeleton.examples.text')}</h3>
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 space-y-3">
          <Skeleton width="90%" height={20} variant="text" />
          <Skeleton width="85%" height={20} variant="text" />
          <Skeleton width="75%" height={20} variant="text" />
          <Skeleton width="80%" height={20} variant="text" />
        </div>
      </div>
    </div>
  );
}
