import { useState } from 'react';
import { Check, Crown, ShieldCheck, ShieldAlert } from 'lucide-react';
import type { Translations } from '../i18n/translations.ts';
import type { UsageInfo, UserProfile } from '../types.ts';

interface VipScreenProps {
  t: Translations;
  user: UserProfile;
  usage: UsageInfo;
  onVerifyServerStatus: () => Promise<void>;
  onTestSecurityLock: () => Promise<{ allowed: boolean; message: string }>;
}

export function VipScreen({
  t,
  user,
  usage,
  onVerifyServerStatus,
  onTestSecurityLock,
}: VipScreenProps) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'success' | 'blocked'>('success');
  const [checking, setChecking] = useState(false);

  const handleVerify = async () => {
    setChecking(true);
    setStatusMessage(null);
    try {
      await onVerifyServerStatus();
      setStatusKind(user.isVip ? 'success' : 'blocked');
      setStatusMessage(
        user.isVip
          ? t.vipVerifiedMsg
          : `${t.currentPlanLabel}: ${t.planRegular} (${usage.remainingToday ?? 0}/${usage.dailyLimit ?? 4})`,
      );
    } finally {
      setChecking(false);
    }
  };

  const handleSecurityTest = async () => {
    setChecking(true);
    setStatusMessage(null);
    try {
      const result = await onTestSecurityLock();
      setStatusKind(result.allowed ? 'success' : 'blocked');
      setStatusMessage(result.allowed ? t.vipVerifiedMsg : t.vipDeniedMsg);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
            {t.vipTitle}
          </h1>
          <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mt-1">
            {t.vipSubtitle}
          </p>
        </div>

        <div className="text-sm font-semibold text-[#191918] dark:text-[#F2EFE9]">
          {t.currentPlanLabel}:{' '}
          <span className="text-[#C96442] dark:text-[#D97757]">
            {user.isVip ? t.planVip : t.planRegular}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div
          className={`rounded-3xl p-6 border bg-white dark:bg-[#21201E] space-y-4 ${
            !user.isVip
              ? 'border-[#C96442] dark:border-[#D97757]'
              : 'border-[#E6E2D8] dark:border-[#35332F]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#191918] dark:text-[#F2EFE9]">
              {t.regularFeaturesTitle}
            </h2>
            {!user.isVip && (
              <span className="text-xs font-semibold text-[#C96442] dark:text-[#D97757]">
                {t.currentPlanLabel}
              </span>
            )}
          </div>

          <ul className="space-y-3 text-sm text-[#57544D] dark:text-[#B8B2A6]">
            {[t.regularFeature1, t.regularFeature2, t.regularFeature3].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#C96442] dark:text-[#D97757] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className={`rounded-3xl p-6 border space-y-4 ${
            user.isVip
              ? 'bg-[#FFF7ED] dark:bg-[#2A2018] border-[#C96442] dark:border-[#D97757]'
              : 'bg-white dark:bg-[#21201E] border-[#E6E2D8] dark:border-[#35332F]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#C96442] dark:text-[#D97757]" />
              <h2 className="text-lg font-bold text-[#191918] dark:text-[#F2EFE9]">
                {t.vipFeaturesTitle}
              </h2>
            </div>
            {user.isVip && (
              <span className="text-xs font-semibold text-[#C96442] dark:text-[#D97757]">
                {t.currentPlanLabel}
              </span>
            )}
          </div>

          <ul className="space-y-3 text-sm text-[#4B4842] dark:text-[#D5D0C5]">
            {[t.vipFeature1, t.vipFeature2, t.vipFeature3].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#C96442] dark:text-[#D97757] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#C96442] dark:text-[#D97757] shrink-0 mt-0.5" />
          <p className="text-sm text-[#4B4842] dark:text-[#D5D0C5] leading-relaxed">
            {t.vipAccountHint}
          </p>
        </div>

        {statusMessage && (
          <div
            className={`p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
              statusKind === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                : 'bg-[#FFF7ED] dark:bg-[#2E2219] border-[#F5D0B5] dark:border-[#5C3A24] text-[#7C3A1D] dark:text-[#F2C3A3]'
            }`}
          >
            {statusKind === 'success' ? (
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={checking}
            onClick={handleVerify}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {t.verifyVipButton}
          </button>

          {!user.isVip && (
            <button
              type="button"
              disabled={checking}
              onClick={handleSecurityTest}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F3F1EC] hover:bg-[#E8E4DA] dark:bg-[#282724] dark:hover:bg-[#32302C] text-[#191918] dark:text-[#F2EFE9] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {t.testSecurityButton}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
