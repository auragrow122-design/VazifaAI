import { useState } from 'react';
import { motion } from 'motion/react';

export const APP_AVATAR_SRC = '/src/assets/images/aura_ai_brown_white_logo_1797067453088.jpg';

export function BrandMark({
  sizeClass = 'w-8 h-8',
  roundedClass = 'rounded-xl',
  alt = 'Aura AI',
}: {
  sizeClass?: string;
  roundedClass?: string;
  alt?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        className={`${sizeClass} ${roundedClass} inline-flex items-center justify-center bg-[#FAF9F6] border border-[#E6E2D8] text-[#4A2B1B] shrink-0`}
        aria-label={alt}
      >
        <svg viewBox="0 0 32 32" fill="none" className="w-3/5 h-3/5">
          <path
            d="M16 4L18.8 13.2L28 16L18.8 18.8L16 28L13.2 18.8L4 16L13.2 13.2L16 4Z"
            fill="currentColor"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`${sizeClass} ${roundedClass} inline-block overflow-hidden shrink-0 border border-[#E6E2D8] dark:border-[#35332F] bg-[#FAF9F6]`}
    >
      <img
        src={APP_AVATAR_SRC}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover scale-[1.08] select-none"
      />
    </span>
  );
}

export function ThinkingStar({
  sizeClass = 'w-11 h-11',
}: {
  sizeClass?: string;
}) {
  return (
    <div className={`${sizeClass} relative shrink-0 select-none`} aria-hidden="true">
      {/* Stationary outer small stars */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <radialGradient id="auraWarmStarDot" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#E6B89C" />
            <stop offset="55%" stopColor="#A64D2E" />
            <stop offset="100%" stopColor="#5C2B16" />
          </radialGradient>
        </defs>

        <path
          d="M38 7.5L39.3 11.7L43.5 13L39.3 14.3L38 18.5L36.7 14.3L32.5 13L36.7 11.7L38 7.5Z"
          fill="url(#auraWarmStarDot)"
          className="animate-pulse"
        />
        <path
          d="M10 30.5L11.2 34.3L15 35.5L11.2 36.7L10 40.5L8.8 36.7L5 35.5L8.8 34.3L10 30.5Z"
          fill="url(#auraWarmStarDot)"
          className="animate-pulse"
        />
      </svg>

      {/* Spinning center warm-brown 4-point star */}
      <motion.svg
        viewBox="0 0 48 48"
        fill="none"
        className="relative w-full h-full"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
      >
        <defs>
          <radialGradient id="auraWarmStarMain" cx="42%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#F4D7C4" />
            <stop offset="38%" stopColor="#C96442" />
            <stop offset="78%" stopColor="#7C3A1D" />
            <stop offset="100%" stopColor="#4A2511" />
          </radialGradient>
          <filter id="auraWarmGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="1.6" floodColor="#C96442" floodOpacity="0.45" />
          </filter>
        </defs>

        <g filter="url(#auraWarmGlow)">
          <path
            d="M24 6C25.1 16.2 31.8 22.9 42 24C31.8 25.1 25.1 31.8 24 42C22.9 31.8 16.2 25.1 6 24C16.2 22.9 22.9 16.2 24 6Z"
            fill="url(#auraWarmStarMain)"
          />
          <path
            d="M24 9.5C24.8 17.3 30.7 23.2 38.5 24C30.7 24.8 24.8 30.7 24 38.5C23.2 30.7 17.3 24.8 9.5 24C17.3 23.2 23.2 17.3 24 9.5Z"
            stroke="#FFF3EB"
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
        </g>
      </motion.svg>
    </div>
  );
}
