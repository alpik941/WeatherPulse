import React from 'react';

type FlagProps = {
  code: string;
  size?: number;
  className?: string;
};

export default function Flag({ code, size = 20, className }: FlagProps) {
  const w = Math.round((size * 3) / 2);
  const h = size;

  switch (code.toLowerCase()) {
    case 'ru':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="33%" y="0" fill="#fff" />
          <rect width="100%" height="33%" y="33%" fill="#0039a6" />
          <rect width="100%" height="34%" y="66%" fill="#d52b1e" />
        </svg>
      );
    case 'us':
    case 'en':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="100%" fill="#b22234" />
          {/* 7 white stripes simplified */}
          {[1, 3, 5].map((i) => (
            <rect key={i} x="0" y={`${(i * h) / 13}`} width="100%" height={`${h / 13}`} fill="#fff" />
          ))}
          <rect width={`${(w * 7) / 19}`} height={`${(h * 7) / 13}`} fill="#3c3b6e" />
          <g transform={`scale(${(w * 7) / 19 / 100})`} fill="#fff">
            {/* single star simplified */}
            <circle cx="40" cy="40" r="12" />
          </g>
        </svg>
      );
    case 'tr':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="100%" fill="#e30a17" />
          <path d={`M${w * 0.45} ${h * 0.5} a${h * 0.12} ${h * 0.12} 0 1 0 0.0001 0`} fill="#fff" />
          <polygon points={`${w * 0.55},${h * 0.42} ${w * 0.62},${h * 0.5} ${w * 0.55},${h * 0.58} ${w * 0.5},${h * 0.5}`} fill="#fff" />
        </svg>
      );
    case 'de':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="33%" y="0" fill="#000" />
          <rect width="100%" height="33%" y="33%" fill="#dd0000" />
          <rect width="100%" height="34%" y="66%" fill="#ffce00" />
        </svg>
      );
    case 'es':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="25%" y="0" fill="#c60b1e" />
          <rect width="100%" height="50%" y="25%" fill="#ffc400" />
          <rect width="100%" height="25%" y="75%" fill="#c60b1e" />
        </svg>
      );
    case 'fr':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width={`${w / 3}`} height="100%" x="0" fill="#0055a4" />
          <rect width={`${w / 3}`} height="100%" x={`${w / 3}`} fill="#fff" />
          <rect width={`${w / 3}`} height="100%" x={`${(w / 3) * 2}`} fill="#ef4135" />
        </svg>
      );
    case 'it':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width={`${w / 3}`} height="100%" x="0" fill="#009246" />
          <rect width={`${w / 3}`} height="100%" x={`${w / 3}`} fill="#fff" />
          <rect width={`${w / 3}`} height="100%" x={`${(w / 3) * 2}`} fill="#ce2b37" />
        </svg>
      );
    case 'ar':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="100%" fill="#006c35" />
        </svg>
      );
    case 'fa':
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="33%" y="0" fill="#239f40" />
          <rect width="100%" height="34%" y="33%" fill="#fff" />
          <rect width="100%" height="33%" y="67%" fill="#da0000" />
        </svg>
      );
    default:
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
          <rect width="100%" height="100%" fill="#ddd" />
        </svg>
      );
  }
}
