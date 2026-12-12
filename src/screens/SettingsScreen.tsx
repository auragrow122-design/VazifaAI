import { Globe, Moon, Sun, Smartphone } from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton.tsx';
import type { Translations } from '../i18n/translations.ts';
import type { AppLanguage, AppTheme } from '../types.ts';

interface SettingsScreenProps {
  t: Translations;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
}

export function SettingsScreen({
  t,
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
}: SettingsScreenProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
          {t.settingsTitle}
        </h1>
        <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mt-1">
          {t.settingsSubtitle}
        </p>
      </div>

      <section className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#191918] dark:text-[#F2EFE9]">
              {t.languageSectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6860] dark:text-[#9C978E] mt-0.5">
              {t.languageSectionDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              { code: 'uz', label: "O'zbekcha", sub: 'Standart' },
              { code: 'ru', label: 'Русский', sub: 'Russian' },
              { code: 'en', label: 'English', sub: 'International' },
            ] as const
          ).map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                className={`min-h-[56px] p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C96442] border-[#C96442] text-white'
                    : 'bg-[#FAF9F6] dark:bg-[#191817] border-[#E6E2D8] dark:border-[#35332F] text-[#191918] dark:text-[#F2EFE9] hover:border-[#C96442]'
                }`}
              >
                <div className="text-sm font-semibold">{item.label}</div>
                <div
                  className={`text-xs mt-0.5 ${
                    active ? 'text-white/85' : 'text-[#6B6860] dark:text-[#9C978E]'
                  }`}
                >
                  {item.sub}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] flex items-center justify-center shrink-0">
            {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </span>
          <div>
            <h2 className="text-base font-bold text-[#191918] dark:text-[#F2EFE9]">
              {t.themeSectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6860] dark:text-[#9C978E] mt-0.5">
              {t.themeSectionDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            className={`min-h-[52px] px-4 py-3 rounded-2xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
              theme === 'light'
                ? 'bg-[#191918] border-[#191918] text-white dark:bg-[#F2EFE9] dark:border-[#F2EFE9] dark:text-[#191918]'
                : 'bg-[#FAF9F6] dark:bg-[#191817] border-[#E6E2D8] dark:border-[#35332F] text-[#4B4842] dark:text-[#D5D0C5] hover:border-[#8C877D]'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>{t.themeLight}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            className={`min-h-[52px] px-4 py-3 rounded-2xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#C96442] border-[#C96442] text-white'
                : 'bg-[#FAF9F6] dark:bg-[#191817] border-[#E6E2D8] dark:border-[#35332F] text-[#4B4842] dark:text-[#D5D0C5] hover:border-[#8C877D]'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>{t.themeDark}</span>
          </button>
        </div>
      </section>

      <section className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#191918] dark:text-[#F2EFE9]">
              {t.installAppTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6860] dark:text-[#9C978E] mt-0.5">
              {t.installAppDesc}
            </p>
          </div>
        </div>

        <PWAInstallButton t={t} />
      </section>
    </div>
  );
}
