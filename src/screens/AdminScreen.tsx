import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Crown,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  Users,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations.ts';
import {
  dismissAdminAlert,
  downloadAdminProjectZip,
  fetchAdminAlerts,
  fetchAdminUsers,
  resolveAssetUrl,
  updateAdminUserBlock,
  updateAdminUserVip,
} from '../lib/api.ts';
import type {
  AbuseAlert,
  AdminUserRecord,
  AdminUsersResponse,
} from '../types.ts';

interface AdminScreenProps {
  t: Translations;
  onPendingAlertsChange?: (count: number) => void;
}

type AdminTab = 'users' | 'alerts';
type UserFilter = 'all' | 'vip' | 'regular' | 'blocked';

export function AdminScreen({ t, onPendingAlertsChange }: AdminScreenProps) {
  const [tab, setTab] = useState<AdminTab>('users');
  const [data, setData] = useState<AdminUsersResponse | null>(null);
  const [alerts, setAlerts] = useState<AbuseAlert[]>([]);
  const [pendingAlertsCount, setPendingAlertsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, alertsRes] = await Promise.all([
        fetchAdminUsers(),
        fetchAdminAlerts(),
      ]);
      setData(usersRes);
      setAlerts(alertsRes.alerts);
      setPendingAlertsCount(alertsRes.pendingCount);
      onPendingAlertsChange?.(alertsRes.pendingCount);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [onPendingAlertsChange]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleToggleVip = async (record: AdminUserRecord) => {
    if (record.isAdmin || updatingId) return;
    setUpdatingId(record.id);
    setError(null);
    try {
      const res = await updateAdminUserVip(record.id, !record.isVip);
      setData((prev) => {
        if (!prev) return prev;
        const users = prev.users.map((u) => (u.id === record.id ? res.user : u));
        const vipUsers = users.filter((u) => u.isVip).length;
        return {
          ...prev,
          totalUsers: users.length,
          vipUsers,
          regularUsers: users.length - vipUsers,
          users,
        };
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update VIP status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleBlock = async (userId: string, currentlyBlocked: boolean) => {
    if (updatingId) return;
    setUpdatingId(userId);
    setError(null);
    try {
      const res = await updateAdminUserBlock(userId, !currentlyBlocked);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === userId ? res.user : u)),
        };
      });
      setAlerts((prev) => {
        const next = prev.map((a) => {
          if (a.userId !== userId) return a;
          return {
            ...a,
            userIsBlocked: res.user.isBlocked,
            status: res.user.isBlocked && a.status === 'pending' ? 'blocked' : a.status,
          };
        });
        const nextPending = next.filter((a) => a.status === 'pending').length;
        setPendingAlertsCount(nextPending);
        onPendingAlertsChange?.(nextPending);
        return next;
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update block status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDismissAlert = async (alertId: string) => {
    if (updatingId) return;
    setUpdatingId(alertId);
    setError(null);
    try {
      const res = await dismissAdminAlert(alertId);
      setAlerts((prev) => {
        const next = prev.map((a) => (a.id === alertId ? res.alert : a));
        const nextPending = next.filter((a) => a.status === 'pending').length;
        setPendingAlertsCount(nextPending);
        onPendingAlertsChange?.(nextPending);
        return next;
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to dismiss alert.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDownloadProjectZip = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    setError(null);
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
      setError(err instanceof Error ? err.message : 'Failed to download project ZIP.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const reasonLabel = (reason: AbuseAlert['reason']) => {
    switch (reason) {
      case 'prompt_injection':
        return t.adminAlertReasonInjection;
      case 'sabotage':
        return t.adminAlertReasonSabotage;
      case 'profanity':
        return t.adminAlertReasonProfanity;
      case 'harmful':
        return t.adminAlertReasonHarmful;
      default:
        return t.adminAlertReasonAi;
    }
  };

  const filteredUsers = useMemo(() => {
    const users = data?.users ?? [];
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === 'vip' && !u.isVip) return false;
      if (filter === 'regular' && u.isVip) return false;
      if (filter === 'blocked' && !u.isBlocked) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }, [data, query, filter]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#C96442] dark:text-[#D97757]" />
            <h1 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
              {t.adminTitle}
            </h1>
          </div>
          <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mt-1">
            {t.adminSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleDownloadProjectZip()}
            disabled={downloadingZip}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className={`w-3.5 h-3.5 ${downloadingZip ? 'animate-bounce' : ''}`} />
            <span>{downloadingZip ? t.adminDownloadingZip : t.adminDownloadZip}</span>
          </button>

          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loading}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#F3F1EC] dark:bg-[#262522] dark:hover:bg-[#32302C] border border-[#E6E2D8] dark:border-[#35332F] text-xs font-semibold text-[#191918] dark:text-[#F2EFE9] flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.adminRefresh}</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#6B6860] dark:text-[#9C978E]">
              {t.adminTotalUsers}
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#191918] dark:text-[#F2EFE9] mt-1">
              {data?.totalUsers ?? '—'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#4B4842] dark:text-[#D5D0C5] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#FFF7ED] dark:bg-[#2A2018] border border-[#F5D0B5] dark:border-[#5C3A24] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#7C3A1D] dark:text-[#F2C3A3]">
              {t.adminVipUsers}
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#4A2511] dark:text-[#F2EFE9] mt-1">
              {data?.vipUsers ?? '—'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/80 dark:bg-[#3A2A1E] text-[#C96442] dark:text-[#D97757] flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#6B6860] dark:text-[#9C978E]">
              {t.adminRegularUsers}
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#191918] dark:text-[#F2EFE9] mt-1">
              {data?.regularUsers ?? '—'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#6B6860] dark:text-[#9C978E] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTab('alerts')}
          className={`text-left rounded-2xl p-5 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
            pendingAlertsCount > 0
              ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900'
              : 'bg-white dark:bg-[#21201E] border-[#E6E2D8] dark:border-[#35332F]'
          }`}
        >
          <div>
            <div
              className={`text-xs font-medium ${
                pendingAlertsCount > 0
                  ? 'text-red-700 dark:text-red-300'
                  : 'text-[#6B6860] dark:text-[#9C978E]'
              }`}
            >
              {t.adminPendingAlerts}
            </div>
            <div
              className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                pendingAlertsCount > 0
                  ? 'text-red-700 dark:text-red-200'
                  : 'text-[#191918] dark:text-[#F2EFE9]'
              }`}
            >
              {pendingAlertsCount}
            </div>
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              pendingAlertsCount > 0
                ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300'
                : 'bg-[#F3F1EC] dark:bg-[#282724] text-[#6B6860] dark:text-[#9C978E]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Main Section Switch Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F1EC] dark:bg-[#262522]">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'users'
              ? 'bg-white dark:bg-[#32302C] text-[#191918] dark:text-[#F2EFE9] shadow-2xs'
              : 'text-[#6B6860] dark:text-[#9C978E] hover:text-[#191918] dark:hover:text-[#F2EFE9]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t.adminTabUsers}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('alerts')}
          className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'alerts'
              ? 'bg-white dark:bg-[#32302C] text-[#191918] dark:text-[#F2EFE9] shadow-2xs'
              : 'text-[#6B6860] dark:text-[#9C978E] hover:text-[#191918] dark:hover:text-[#F2EFE9]'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t.adminTabAlerts}</span>
          {pendingAlertsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-mono tabular-nums leading-none">
              {pendingAlertsCount}
            </span>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {tab === 'users' ? (
        <>
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8C877D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.adminSearchPlaceholder}
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] text-sm text-[#191918] dark:text-[#F2EFE9] placeholder:text-[#9C978E] focus:outline-none focus:ring-2 focus:ring-[#C96442]"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3F1EC] dark:bg-[#262522] self-start sm:self-auto overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: t.adminFilterAll },
                  { id: 'vip', label: t.adminFilterVip },
                  { id: 'regular', label: t.adminFilterRegular },
                  { id: 'blocked', label: t.adminBlockedBadge },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    filter === item.id
                      ? 'bg-white dark:bg-[#32302C] text-[#191918] dark:text-[#F2EFE9] font-semibold shadow-2xs'
                      : 'text-[#6B6860] dark:text-[#9C978E] hover:text-[#191918] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Users List */}
          <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl overflow-hidden">
            {loading && !data ? (
              <div className="p-8 text-center text-sm text-[#6B6860] dark:text-[#9C978E]">
                ...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B6860] dark:text-[#9C978E]">
                {t.adminNoUsers}
              </div>
            ) : (
              <div className="divide-y divide-[#E6E2D8] dark:divide-[#35332F]">
                {filteredUsers.map((record) => {
                  const initials = record.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const isBusy = updatingId === record.id;

                  return (
                    <div
                      key={record.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {record.avatarUrl ? (
                          <img
                            src={record.avatarUrl}
                            alt={record.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-2xl object-cover border border-[#E6E2D8] dark:border-[#35332F] shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-2xl bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] font-serif-editorial text-sm font-semibold flex items-center justify-center shrink-0">
                            {initials || 'U'}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#191918] dark:text-[#F2EFE9] truncate">
                              {record.name}
                            </span>
                            {record.isVip && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFF7ED] dark:bg-[#2E2219] border border-[#F5D0B5] dark:border-[#5C3A24] text-[11px] font-semibold text-[#C96442] dark:text-[#D97757]">
                                <Crown className="w-3 h-3" />
                                <span>VIP</span>
                              </span>
                            )}
                            {record.isAdmin && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3F1EC] dark:bg-[#2D2B27] border border-[#E6E2D8] dark:border-[#3E3B36] text-[11px] font-semibold text-[#4B4842] dark:text-[#D5D0C5]">
                                <ShieldCheck className="w-3 h-3" />
                                <span>{t.adminBadge}</span>
                              </span>
                            )}
                            {record.isBlocked && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-[11px] font-semibold text-red-700 dark:text-red-300">
                                <Ban className="w-3 h-3" />
                                <span>{t.adminBlockedBadge}</span>
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-[#6B6860] dark:text-[#9C978E] truncate mt-0.5">
                            {record.email}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#8C877D] font-mono tabular-nums mt-1.5">
                            <span>
                              {t.adminJoinedLabel}: {new Date(record.createdAt).toLocaleDateString()}
                            </span>
                            <span>
                              {t.adminTodayPhotosLabel}: {record.usedToday}
                              {record.isVip ? '' : '/4'}
                            </span>
                            <span>
                              {t.adminChatsLabel}: {record.conversationsCount}
                            </span>
                          </div>
                        </div>
                      </div>

                      {!record.isAdmin && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleVip(record)}
                            className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${
                              record.isVip
                                ? 'bg-[#F3F1EC] hover:bg-[#E8E4DA] dark:bg-[#2D2B27] dark:hover:bg-[#383530] text-[#4B4842] dark:text-[#DFDBD2]'
                                : 'bg-[#C96442] hover:bg-[#B85636] text-white'
                            }`}
                          >
                            <Crown className="w-3.5 h-3.5" />
                            <span>{record.isVip ? t.adminRevokeVip : t.adminGrantVip}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleBlock(record.id, record.isBlocked)}
                            className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${
                              record.isBlocked
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                            }`}
                          >
                            {record.isBlocked ? (
                              <>
                                <ShieldOff className="w-3.5 h-3.5" />
                                <span>{t.adminUnblockUser}</span>
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" />
                                <span>{t.adminBlockUser}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Alerts Feed */
        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl overflow-hidden">
          {alerts.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="text-sm text-[#6B6860] dark:text-[#9C978E]">
                {t.adminNoAlerts}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E2D8] dark:divide-[#35332F]">
              {alerts.map((alert) => {
                const isBusy =
                  updatingId === alert.id || updatingId === alert.userId;
                return (
                  <div key={alert.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#191918] dark:text-[#F2EFE9]">
                            {alert.userName}
                          </span>
                          <span className="text-xs text-[#6B6860] dark:text-[#9C978E]">
                            ({alert.userEmail})
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-[11px] font-semibold text-red-700 dark:text-red-300">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{reasonLabel(alert.reason)}</span>
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#F3F1EC] dark:bg-[#2D2B27] text-[#57544D] dark:text-[#B8B2A6] font-medium">
                            {alert.userIsBlocked || alert.status === 'blocked'
                              ? t.adminAlertStatusBlocked
                              : alert.status === 'dismissed'
                                ? t.adminAlertStatusDismissed
                                : t.adminAlertStatusPending}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#8C877D] font-mono tabular-nums">
                          {new Date(alert.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleToggleBlock(alert.userId, alert.userIsBlocked)
                          }
                          className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${
                            alert.userIsBlocked
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-red-600 hover:bg-red-700 text-white'
                          }`}
                        >
                          {alert.userIsBlocked ? (
                            <>
                              <ShieldOff className="w-3.5 h-3.5" />
                              <span>{t.adminUnblockUser}</span>
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5" />
                              <span>{t.adminBlockUser}</span>
                            </>
                          )}
                        </button>

                        {alert.status === 'pending' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDismissAlert(alert.id)}
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F3F1EC] hover:bg-[#E8E4DA] dark:bg-[#2D2B27] dark:hover:bg-[#383530] text-xs font-medium text-[#4B4842] dark:text-[#DFDBD2] flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>{t.adminDismissAlert}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-[#191817] border border-[#E6E2D8] dark:border-[#35332F] space-y-2.5">
                      {alert.imageUrl && (
                        <img
                          src={resolveAssetUrl(alert.imageUrl)}
                          alt="Flagged attachment"
                          referrerPolicy="no-referrer"
                          className="max-h-40 rounded-xl object-contain border border-[#E6E2D8] dark:border-[#35332F]"
                        />
                      )}
                      <p className="text-sm text-[#191918] dark:text-[#F2EFE9] whitespace-pre-wrap break-words">
                        {alert.messageText}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
