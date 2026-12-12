import { motion } from 'motion/react';
import { BrandMark } from '../components/BrandLogo.tsx';
import type { Translations } from '../i18n/translations.ts';

interface SplashScreenProps {
  t: Translations;
  onContinue: () => void;
}

export function SplashScreen({ t, onContinue }: SplashScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-[#FAF9F6] dark:bg-[#191817] text-[#191918] dark:text-[#F2EFE9]">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md flex flex-col items-center text-center"
      >
        <div className="mb-6 shadow-sm rounded-2xl">
          <BrandMark sizeClass="w-20 h-20" roundedClass="rounded-2xl" alt={t.appName} />
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#191918] dark:text-[#F2EFE9] mb-3">
          {t.appName}
        </h1>
        <p className="text-sm sm:text-base text-[#6B6860] dark:text-[#9C978E] leading-relaxed max-w-sm mb-8">
          {t.tagline}
        </p>

        <div className="flex items-center gap-3 text-xs font-medium text-[#7A766E] dark:text-[#9C978E] mb-6">
          <span className="inline-block w-4 h-4 border-2 border-[#C96442] border-t-transparent rounded-full animate-spin" />
          <span>{t.splashLoading}</span>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-[#C96442] dark:text-[#D97757] hover:bg-[#F3F1EC] dark:hover:bg-[#282724] transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.splashSkip}
        </button>
      </motion.div>
    </div>
  );
}
