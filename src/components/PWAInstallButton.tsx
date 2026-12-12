import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import type { Translations } from '../i18n/translations.ts';

interface PWAInstallButtonProps {
  t: Translations;
  compact?: boolean;
}

export function PWAInstallButton({ t, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`min-h-[38px] rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.installAppBtn}</span>
      </button>
    );
  }

  if (isIOS || !compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`min-h-[38px] rounded-xl bg-white hover:bg-[#F3F1EC] dark:bg-[#262522] dark:hover:bg-[#32302C] border border-[#E6E2D8] dark:border-[#35332F] text-[#191918] dark:text-[#F2EFE9] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
          }`}
        >
          <Smartphone className="w-4 h-4 text-[#C96442] shrink-0" />
          <span>{t.installAppBtn}</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-lg font-semibold text-[#191918] dark:text-[#F2EFE9]">
                  {t.installAppTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#6B6860] hover:bg-[#F3F1EC] dark:hover:bg-[#2D2B27] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#57544D] dark:text-[#B8B2A6] whitespace-pre-line leading-relaxed">
                {isIOS ? t.installIosSteps : t.installAndroidSteps}
              </p>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-sm font-semibold cursor-pointer"
              >
                {t.closeLabel}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
