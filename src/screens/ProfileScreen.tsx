import { useState } from 'react';
import { Crown, Download, LogOut, Mail, ShieldCheck, Calendar } from 'lucide-react';
import { downloadAdminProjectZip } from '../lib/api.ts';
import type { Translations } from '../i18n/translations.ts';
import type { UsageInfo, UserProfile } from '../types.ts';

interface ProfileScreenProps {
  t: Translations;
  user: UserProfile;
  usage: UsageInfo;
  totalConversations: number;
  onSignOut: () => Promise<void>;
}

export function ProfileScreen({
  t,
  user,
  usage,
  totalConversations,
  onSignOut,
}: ProfileScreenProps) {
  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const handleDownloadProjectZip = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    setDownloadError(null);
    try {
      const blob = await downloadAdminProjectZip();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'VazifaAI-github-apk.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: unknown) {
      setDownloadError(err instanceof Error ? err.message : 'Failed to download ZIP.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const limit = usage.dailyLimit ?? 4;
  const used = usage.usedToday;
  const percent = usage.isVip ? 100 : Math.min(100, Math.round((used / limit) * 100));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
          {t.profileTitle}
        </h1>
        <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mt-1">
          {t.profileSubtitle}
        </p>
      </div>

      <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[#E6E2D8] dark:border-[#35332F]"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#C96442] text-white font-serif-editorial text-xl font-semibold flex items-center justify-center shrink-0">
              {initials || 'V'}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-[#191918] dark:text-[#F2EFE9] truncate">
              {user.name}
            </h2>
            <div className="flex items-center gap-1.5 text-sm text-[#6B6860] dark:text-[#9C978E] mt-0.5 truncate">
              <Mail className="w-4 h-4 shrink-0 text-[#8C877D]" />
              <span className="truncate">{user.email}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold shrink-0">
          {user.isVip ? (
            <span className="inline-flex items-center gap-1.5 text-[#C96442] dark:text-[#D97757]">
              <Crown className="w-4 h-4" />
              {t.planVip}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#4B4842] dark:text-[#D5D0C5]">
              <ShieldCheck className="w-4 h-4 text-[#C96442]" />
              {t.planRegular}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-5 space-y-3">
          <div className="text-xs font-semibold text-[#6B6860] dark:text-[#9C978E]">
            {t.dailyUsageLabel}
          </div>
          <div className="text-2xl font-bold text-[#191918] dark:text-[#F2EFE9] font-mono tabular-nums">
            {usage.isVip ? t.unlimitedVip : `${used} / ${limit}`}
          </div>

          {!usage.isVip && (
            <div className="w-full h-2 rounded-full bg-[#F3F1EC] dark:bg-[#282724] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C96442] transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          )}

          <div className="flex items-center gap-1.5 text-xs text-[#6B6860] dark:text-[#9C978E] tabular-nums">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t.resetsAtLabel}: {new Date(usage.resetsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-5 space-y-3">
          <div className="text-xs font-semibold text-[#6B6860] dark:text-[#9C978E]">
            {t.totalChatsLabel}
          </div>
          <div className="text-2xl font-bold text-[#191918] dark:text-[#F2EFE9] font-mono tabular-nums">
            {totalConversations}
          </div>
          <p className="text-xs text-[#6B6860] dark:text-[#9C978E] leading-relaxed">
            {t.solvedPhotosNote}
          </p>
        </div>
      </div>

      {downloadError && (
        <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 font-medium">
          {downloadError}
        </div>
      )}

      <div className="pt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[48px] px-5 py-3 rounded-2xl bg-white dark:bg-[#21201E] border border-red-200 dark:border-red-900/70 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.signOutButton}</span>
        </button>

        {user.isAdmin && (
          <button
            type="button"
            onClick={() => void handleDownloadProjectZip()}
            disabled={downloadingZip}
            className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#C96442] hover:bg-[#B85636] text-white font-semibold text-sm flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className={`w-4 h-4 ${downloadingZip ? 'animate-bounce' : ''}`} />
            <span>{downloadingZip ? t.adminDownloadingZip : t.adminDownloadZip}</span>
          </button>
        )}
      </div>
    </div>
  );
}
