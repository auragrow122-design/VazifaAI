import React, { useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff } from 'lucide-react';
import { BrandMark } from '../components/BrandLogo.tsx';
import { ThreeDotsMenu } from '../components/ThreeDotsMenu.tsx';
import { isNativeCapacitor } from '../lib/api.ts';
import type { Translations } from '../i18n/translations.ts';
import type { AppLanguage, AppTheme } from '../types.ts';

interface LoginScreenProps {
  t: Translations;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  blockedMessage?: string | null;
  onLogin: (email: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
}

export function LoginScreen({
  t,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  blockedMessage,
  onLogin,
  onGoogleLogin,
}: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await onGoogleLogin();
    } catch (err: unknown) {
      const apiErr = err as Error & { code?: string };
      if (apiErr.code === 'ACCOUNT_BLOCKED') {
        setError(t.accountBlockedMessage);
      } else if (
        apiErr.code !== 'auth/popup-closed-by-user' &&
        apiErr.code !== 'auth/cancelled-popup-request'
      ) {
        setError(isNativeCapacitor() ? t.googleSignInFailed : apiErr.message || t.googleSignInFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(t.loginInvalidEmail);
      return;
    }
    if (!password || password.length < 6) {
      setError(t.passwordTooShort);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await onLogin(trimmedEmail, password);
    } catch (err: unknown) {
      const apiErr = err as Error & { code?: string };
      if (apiErr.code === 'ACCOUNT_BLOCKED') {
        setError(t.accountBlockedMessage);
      } else if (apiErr.code === 'INVALID_PASSWORD') {
        setError(t.passwordIncorrect);
      } else if (apiErr.code === 'PASSWORD_TOO_SHORT') {
        setError(t.passwordTooShort);
      } else {
        setError(apiErr.message || t.loginInvalidEmail);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#191817] text-[#191918] dark:text-[#F2EFE9]">
      {/* Minimal Top Bar with Three-Dots Language & Theme Menu */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark sizeClass="w-8 h-8" roundedClass="rounded-xl" alt={t.appName} />
          <span className="font-serif-editorial text-xl font-semibold tracking-tight whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        <ThreeDotsMenu
          t={t}
          language={language}
          onChangeLanguage={onChangeLanguage}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
      </header>

      {/* Main Split Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Hero */}
        <section className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3.5">
            <BrandMark sizeClass="w-12 h-12" roundedClass="rounded-2xl" alt={t.appName} />
            <div>
              <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#191918] dark:text-[#F2EFE9] text-balance">
                {t.appName}
              </h1>
              <p className="text-xs sm:text-sm text-[#6B6860] dark:text-[#9C978E] mt-1">
                O‘zbek · Русский · English
              </p>
            </div>
          </div>

          <p className="text-base sm:text-lg text-[#3C3A35] dark:text-[#D5D0C5] leading-relaxed max-w-xl">
            {t.tagline}
          </p>

          <ul className="space-y-3 pt-2">
            {[t.loginFeature1, t.loginFeature2, t.loginFeature3].map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#57544D] dark:text-[#B8B2A6]">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Right Sign-In Card */}
        <section className="lg:col-span-6">
          <div className="w-full max-w-md mx-auto bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9] mb-2">
              {t.loginTitle}
            </h2>
            <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mb-6">
              {t.loginSubtitle}
            </p>

            {(error || blockedMessage) && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 font-medium">
                {error || blockedMessage}
              </div>
            )}

            {/* Official-style Google Auth Button */}
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-[#F3F1EC] dark:bg-[#282724] dark:hover:bg-[#32302C] border border-[#DAD5CA] dark:border-[#423F39] text-[#191918] dark:text-[#F2EFE9] font-semibold text-sm flex items-center justify-center gap-3 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              <span>{t.googleAuthButton}</span>
            </button>

            {/* Clean Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-[#E6E2D8] dark:bg-[#35332F]" />
              <span className="text-xs font-medium text-[#8C877D]">
                {t.orDivider}
              </span>
              <div className="flex-1 h-px bg-[#E6E2D8] dark:bg-[#35332F]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#4B4842] dark:text-[#D5D0C5] mb-1.5"
                >
                  {t.emailLabel}
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#191817] border border-[#E6E2D8] dark:border-[#35332F] text-sm text-[#191918] dark:text-[#F2EFE9] placeholder:text-[#9C978E] focus:outline-none focus:ring-2 focus:ring-[#C96442]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#4B4842] dark:text-[#D5D0C5] mb-1.5"
                >
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#191817] border border-[#E6E2D8] dark:border-[#35332F] text-sm text-[#191918] dark:text-[#F2EFE9] placeholder:text-[#9C978E] focus:outline-none focus:ring-2 focus:ring-[#C96442]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? t.hidePassword : t.showPassword}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#6B6860] hover:text-[#191918] dark:text-[#9C978E] dark:hover:text-[#F2EFE9] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <span>{t.signInWithGoogle}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </form>

            <p className="mt-6 pt-5 border-t border-[#E6E2D8] dark:border-[#35332F] text-xs text-[#6B6860] dark:text-[#9C978E] leading-relaxed">
              {t.loginPrivacyNote}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
