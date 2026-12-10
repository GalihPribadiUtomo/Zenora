import React from 'react';

interface ZenoraMascotProps {
  className?: string;
}

/**
 * Reusable friendly blue ZENORA Penguin Mascot (SVG, zero pink).
 */
export const ZenoraMascot: React.FC<ZenoraMascotProps> = ({ className = 'w-28 h-28' }) => {
  return (
    <svg
      viewBox="0 0 140 140"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Maskot Penguin ZENORA"
    >
      {/* Shadow */}
      <ellipse cx="70" cy="130" rx="34" ry="6" fill="var(--border)" opacity="0.55" />

      {/* Body */}
      <ellipse cx="70" cy="84" rx="36" ry="40" fill="#2563EB" />
      <ellipse cx="70" cy="88" rx="25" ry="30" fill="#F2F6FF" />

      {/* Wings */}
      <ellipse cx="32" cy="84" rx="10" ry="20" transform="rotate(18 32 84)" fill="#1746B8" />
      <ellipse cx="108" cy="84" rx="10" ry="20" transform="rotate(-18 108 84)" fill="#1746B8" />

      {/* Head */}
      <circle cx="70" cy="48" r="28" fill="#2563EB" />
      <ellipse cx="70" cy="54" rx="20" ry="18" fill="#F2F6FF" />

      {/* Hachimaki Headband */}
      <path d="M43 38 C55 32, 85 32, 97 38 L95 45 C84 40, 56 40, 45 45 Z" fill="#FFFFFF" />
      <circle cx="70" cy="38" r="5" fill="#2563EB" />

      {/* Eyes */}
      <circle cx="60" cy="49" r="3.5" fill="#14264B" />
      <circle cx="80" cy="49" r="3.5" fill="#14264B" />
      <circle cx="61.2" cy="47.8" r="1.1" fill="#FFFFFF" />
      <circle cx="81.2" cy="47.8" r="1.1" fill="#FFFFFF" />

      {/* Soft Blue Cheeks (Zero Pink) */}
      <ellipse cx="52" cy="56" rx="4" ry="2.2" fill="#DCE9FF" />
      <ellipse cx="88" cy="56" rx="4" ry="2.2" fill="#DCE9FF" />

      {/* Beak */}
      <path d="M64 55 L76 55 L70 62 Z" fill="#E9A23B" />

      {/* Blue Scarf */}
      <path d="M46 69 C58 75, 82 75, 94 69 L96 77 C82 82, 58 82, 44 77 Z" fill="#4389F5" />
      <path d="M77 75 L87 95 L77 97 L70 78 Z" fill="#1746B8" />

      {/* Japanese Book */}
      <rect x="82" y="78" width="26" height="30" rx="4" fill="#14264B" stroke="#5794FF" strokeWidth="1.5" />
      <text x="95" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold" fontFamily="sans-serif">
        日本
      </text>

      {/* Feet */}
      <ellipse cx="56" cy="124" rx="10" ry="5" fill="#E9A23B" />
      <ellipse cx="84" cy="124" rx="10" ry="5" fill="#E9A23B" />
    </svg>
  );
};
