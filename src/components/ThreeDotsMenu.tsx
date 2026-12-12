import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Moon, MoreHorizontal, Sun } from 'lucide-react';
import type { Translations } from '../i18n/translations.ts';
import type { AppLanguage, AppTheme } from '../types.ts';

interface ThreeDotsMenuProps {
  t: Translations;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: AppTheme;
  onToggleTheme: () => void;
}

export function ThreeDotsMenu({
  t,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
}: ThreeDotsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const languages: Array<{ code: AppLanguage; label: string }> = [
    { code: 'uz', label: "O'zbekcha" },
    { code: 'ru', label: 'Русский' },
    { code: 'en', label: 'English' },
  ];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu"
        aria-expanded={open}
        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#282724] border border-[#E6E2D8] dark:border-[#35332F] text-[#4B4842] dark:text-[#D5D0C5] hover:bg-[#F3F1EC] dark:hover:bg-[#32302C] transition-colors cursor-pointer"
      >
        <MoreHorizontal className="w-5 h-5" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-[#282724] border border-[#E6E2D8] dark:border-[#35332F] shadow-lg p-1.5 z-50">
          <div className="px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#7A766E] dark:text-[#9C978E]">
            <Globe className="w-3.5 h-3.5" />
            <span>{t.languageSectionTitle}</span>
          </div>

          <div className="space-y-0.5">
            {languages.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    onChangeLanguage(item.code);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-xl text-sm flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F3F1EC] dark:bg-[#35332F] text-[#191918] dark:text-[#F2EFE9] font-semibold'
                      : 'text-[#4B4842] dark:text-[#D5D0C5] hover:bg-[#FAF9F6] dark:hover:bg-[#32302C]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <Check className="w-4 h-4 text-[#C96442] dark:text-[#D97757]" />}
                </button>
              );
            })}
          </div>

          <div className="my-1.5 border-t border-[#E6E2D8] dark:border-[#35332F]" />

          <button
            type="button"
            onClick={() => {
              onToggleTheme();
              setOpen(false);
            }}
            className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl text-sm text-[#4B4842] dark:text-[#D5D0C5] hover:bg-[#FAF9F6] dark:hover:bg-[#32302C] flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>{theme === 'dark' ? t.themeLight : t.themeDark}</span>
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#D97757]" />
            ) : (
              <Moon className="w-4 h-4 text-[#6B6860]" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
