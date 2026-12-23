import React from 'react';

export type ZenoraLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ZenoraLogoProps {
  size?: ZenoraLogoSize;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<ZenoraLogoSize, string> = {
  xs: 'w-7 h-7 rounded-lg',
  sm: 'w-8 h-8 rounded-xl',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
  xl: 'w-20 h-20 rounded-2xl',
};

/**
 * Official ZENORA Brand Logo component.
 * Uses the single canonical brand asset without altering proportions, colors, or symbol design.
 */
export const ZenoraLogo: React.FC<ZenoraLogoProps> = ({
  size = 'sm',
  className = '',
  alt = 'ZENORA Logo',
}) => {
  return (
    <img
      src="/zenora-brand.jpg"
      alt={alt}
      loading="eager"
      decoding="async"
      className={`${SIZE_CLASSES[size]} object-contain bg-[#0A0E14] border border-[var(--border)] shrink-0 select-none ${className}`}
    />
  );
};
