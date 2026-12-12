import { useEffect, useState } from 'react';
import {
  Crown,
  History,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BrandMark } from './components/BrandLogo.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { ThreeDotsMenu } from './components/ThreeDotsMenu.tsx';
import { TRANSLATIONS } from './i18n/translations.ts';
import {
  createNewConversation,
  deleteConversationById,
  fetchAdminAlerts,
  fetchSession,
  fetchUsage,
  listConversations,
  loginWithGoogleIdToken,
  loginWithGoogleProfile,
  logoutSession,
  solveHomework,
  testVipElevationSecurity,
} from './lib/api.ts';
import { signInWithGooglePopup, signOutFirebaseAuth } from './lib/firebaseAuth.ts';
import { AdminScreen } from './screens/AdminScreen.tsx';
import { ChatScreen } from './screens/ChatScreen.tsx';
import { HistoryScreen } from './screens/HistoryScreen.tsx';
import { ImageSelectionScreen } from './screens/ImageSelectionScreen.tsx';
import { LoginScreen } from './screens/LoginScreen.tsx';
import { ProfileScreen } from './screens/ProfileScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { SplashScreen } from './screens/SplashScreen.tsx';
import { VipScreen } from './screens/VipScreen.tsx';
import type {
  AppLanguage,
  AppScreen,
  AppTheme,
  Conversation,
  SubjectMode,
  UsageInfo,
  UserProfile,
} from './types.ts';

const LANG_STORAGE_KEY = 'vazifa_ai_language';
const THEME_STORAGE_KEY = 'vazifa_ai_theme';

function getInitialLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'uz';
}

function getInitialTheme(): AppTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [language, setLanguage] = useState<AppLanguage>(getInitialLanguage);
  const [theme, setTheme] = useState<AppTheme>(getInitialTheme);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [subject, setSubject] = useState<SubjectMode>('all');

  const [pendingImage, setPendingImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);

  const [sending, setSending] = useState(false);
  const [optimisticOutgoing, setOptimisticOutgoing] = useState<{
    text: string;
    imagePreviewUrl?: string;
  } | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [blockedNotice, setBlockedNotice] = useState<string | null>(null);
  const [pendingAlertsCount, setPendingAlertsCount] = useState(0);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    let cancelled = false;
    const minTimer = new Promise((resolve) => setTimeout(resolve, 900));

    async function boot() {
      const session = await fetchSession();
      let loadedConversations: Conversation[] = [];
      if (session) {
        try {
          loadedConversations = await listConversations();
        } catch {
          loadedConversations = [];
        }
      }
      await minTimer;
      if (cancelled) return;

      if (session) {
        setUser(session.user);
        setUsage(session.usage);
        setConversations(loadedConversations);
        if (loadedConversations.length > 0) {
          setActiveConversationId(loadedConversations[0].id);
        }
        setScreen('chat');
      } else {
        setScreen('login');
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user?.isAdmin) {
      setPendingAlertsCount(0);
      return;
    }
    let active = true;
    const pollAlerts = async () => {
      try {
        const res = await fetchAdminAlerts();
        if (active) setPendingAlertsCount(res.pendingCount);
      } catch {
        // ignore transient polling failure
      }
    };
    void pollAlerts();
    const timer = setInterval(() => {
      void pollAlerts();
    }, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user?.isAdmin]);

  const forceBlockedLogout = async () => {
    await Promise.all([logoutSession(), signOutFirebaseAuth()]);
    setUser(null);
    setUsage(null);
    setConversations([]);
    setActiveConversationId(null);
    setPendingImage(null);
    setBlockedNotice(t.accountBlockedMessage);
    setScreen('login');
  };

  const handleLogin = async (email: string, password: string) => {
    setBlockedNotice(null);
    const res = await loginWithGoogleProfile({ email, password });
    setUser(res.user);
    setUsage(res.usage);
    const convs = await listConversations();
    setConversations(convs);
    setActiveConversationId(convs[0]?.id ?? null);
    setScreen('chat');
  };

  const handleGoogleLogin = async () => {
    setBlockedNotice(null);
    const idToken = await signInWithGooglePopup();
    const res = await loginWithGoogleIdToken(idToken);
    setUser(res.user);
    setUsage(res.usage);
    const convs = await listConversations();
    setConversations(convs);
    setActiveConversationId(convs[0]?.id ?? null);
    setScreen('chat');
  };

  const handleSignOut = async () => {
    await Promise.all([logoutSession(), signOutFirebaseAuth()]);
    setUser(null);
    setUsage(null);
    setConversations([]);
    setActiveConversationId(null);
    setPendingImage(null);
    setBlockedNotice(null);
    setScreen('login');
  };

  const handleNewChat = async () => {
    setChatError(null);
    setPendingImage(null);
    if (!user) return;
    try {
      const conv = await createNewConversation({
        title: t.newChat,
        subject,
        language,
      });
      setConversations((prev) => [conv, ...prev]);
      setActiveConversationId(conv.id);
      setScreen('chat');
    } catch {
      setActiveConversationId(null);
      setScreen('chat');
    }
  };

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const handleSendMessage = async (text: string) => {
    if (!user) return;
    setChatError(null);
    setOptimisticOutgoing({
      text: text || t.attachPreviewTag,
      imagePreviewUrl: pendingImage?.previewUrl,
    });
    setSending(true);
    try {
      const res = await solveHomework({
        conversationId: activeConversationId ?? undefined,
        text,
        imageBase64: pendingImage?.base64,
        imageMimeType: pendingImage?.mimeType,
        language,
        subject,
      });

      setPendingImage(null);
      setUsage(res.usage);
      setActiveConversationId(res.conversation.id);
      setConversations((prev) => {
        const without = prev.filter((c) => c.id !== res.conversation.id);
        return [res.conversation, ...without];
      });
    } catch (err: unknown) {
      const e = err as Error & { code?: string; usage?: UsageInfo };
      if (e.code === 'ACCOUNT_BLOCKED') {
        await forceBlockedLogout();
        return;
      }
      if (e.usage) setUsage(e.usage);
      setChatError(e.message || 'Failed to send homework request.');
    } finally {
      setSending(false);
      setOptimisticOutgoing(null);
    }
  };

  const handleSubmitImageFromScreen = (params: {
    imageBase64: string;
    mimeType: string;
    previewUrl: string;
    note: string;
  }) => {
    setChatError(null);
    setPendingImage(null);
    setOptimisticOutgoing({
      text: params.note.trim() || t.attachPreviewTag,
      imagePreviewUrl: params.previewUrl,
    });
    setSending(true);
    setScreen('chat');

    void (async () => {
      try {
        const res = await solveHomework({
          conversationId: activeConversationId ?? undefined,
          text: params.note,
          imageBase64: params.imageBase64,
          imageMimeType: params.mimeType,
          language,
          subject,
        });

        setUsage(res.usage);
        setActiveConversationId(res.conversation.id);
        setConversations((prev) => {
          const without = prev.filter((c) => c.id !== res.conversation.id);
          return [res.conversation, ...without];
        });
      } catch (err: unknown) {
        const e = err as Error & { code?: string; usage?: UsageInfo };
        if (e.code === 'ACCOUNT_BLOCKED') {
          await forceBlockedLogout();
          return;
        }
        if (e.usage) setUsage(e.usage);
        setChatError(e.message || 'Failed to send homework request.');
      } finally {
        setSending(false);
        setOptimisticOutgoing(null);
      }
    })();
  };

  const handleDeleteConversation = async (id: string) => {
    await deleteConversationById(id);
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (activeConversationId === id) {
        setActiveConversationId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const handleVerifyVipServer = async () => {
    const res = await fetchUsage();
    setUser(res.user);
    setUsage(res.usage);
  };

  const handleTestVipSecurity = async () => {
    try {
      const res = await testVipElevationSecurity();
      if (res.usage) setUsage(res.usage);
      return { allowed: res.isVip, message: 'Verified' };
    } catch (err: unknown) {
      return {
        allowed: false,
        message: err instanceof Error ? err.message : 'Forbidden',
      };
    }
  };

  if (screen === 'splash') {
    return (
      <SplashScreen
        t={t}
        onContinue={() => setScreen(user ? 'chat' : 'login')}
      />
    );
  }

  if (screen === 'login' || !user || !usage) {
    return (
      <LoginScreen
        t={t}
        language={language}
        onChangeLanguage={setLanguage}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        blockedMessage={blockedNotice}
        onLogin={handleLogin}
        onGoogleLogin={handleGoogleLogin}
      />
    );
  }

  const navItems: Array<{
    id: AppScreen;
    label: string;
    icon: typeof MessageSquare;
  }> = [
    { id: 'chat', label: t.navChat, icon: MessageSquare },
    { id: 'history', label: t.navHistory, icon: History },
    { id: 'vip', label: t.navVip, icon: Crown },
    ...(user.isAdmin
      ? [{ id: 'admin' as const, label: t.navAdmin, icon: ShieldCheck }]
      : []),
    { id: 'settings', label: t.navSettings, icon: Settings },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-[#FAF9F6] dark:bg-[#191817] text-[#191918] dark:text-[#F2EFE9] overflow-hidden">
      {/* Claude-Style Warm Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col shrink-0 bg-[#F3F1EC] dark:bg-[#21201E] border-r border-[#E6E2D8] dark:border-[#35332F]">
        <div className="px-4 py-3.5 border-b border-[#E6E2D8] dark:border-[#35332F] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark sizeClass="w-8 h-8" roundedClass="rounded-xl" alt={t.appName} />
            <span className="font-serif-editorial text-lg font-semibold tracking-tight truncate">
              {t.appName}
            </span>
          </div>

          <ThreeDotsMenu
            t={t}
            language={language}
            onChangeLanguage={setLanguage}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          />
        </div>

        <div className="p-3.5 space-y-2 border-b border-[#E6E2D8] dark:border-[#35332F]">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newChat}</span>
          </button>

          <nav className="pt-1.5 space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                screen === item.id || (screen === 'image-select' && item.id === 'chat');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#2D2B27] text-[#191918] dark:text-[#F2EFE9] font-semibold shadow-2xs'
                      : 'text-[#57544D] dark:text-[#B8B2A6] hover:bg-[#EAE7DF] dark:hover:bg-[#2B2926]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.id === 'admin' && pendingAlertsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-mono tabular-nums leading-none">
                      {pendingAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {conversations.slice(0, 10).map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => {
                setActiveConversationId(conv.id);
                setScreen('chat');
              }}
              className={`w-full min-h-[38px] px-3 py-2 rounded-xl text-left text-xs transition-colors truncate cursor-pointer ${
                conv.id === activeConversationId && screen === 'chat'
                  ? 'bg-white dark:bg-[#2D2B27] text-[#191918] dark:text-[#F2EFE9] font-semibold'
                  : 'text-[#6B6860] dark:text-[#9C978E] hover:bg-[#EAE7DF] dark:hover:bg-[#2B2926]'
              }`}
            >
              {conv.title}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-[#E6E2D8] dark:border-[#35332F]">
          <button
            type="button"
            onClick={() => setScreen('profile')}
            className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#191918] dark:text-[#F2EFE9] truncate">
                {user.name}
              </div>
              <div className="text-[11px] text-[#6B6860] dark:text-[#9C978E] truncate font-mono tabular-nums">
                {user.isVip
                  ? t.unlimitedVip
                  : `${usage.remainingToday ?? 0}/${usage.dailyLimit ?? 4}`}
              </div>
            </div>
            {user.isVip && <Crown className="w-4 h-4 text-[#C96442] shrink-0" />}
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Top Bar with 3-Dots Menu */}
      <header className="lg:hidden shrink-0 h-14 px-4 bg-[#FAF9F6]/95 dark:bg-[#191817]/95 backdrop-blur-md border-b border-[#E6E2D8] dark:border-[#35332F] flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-2 min-w-0">
          <BrandMark sizeClass="w-8 h-8" roundedClass="rounded-xl" alt={t.appName} />
          <span className="font-serif-editorial text-lg font-semibold tracking-tight truncate">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton t={t} compact />
          <ThreeDotsMenu
            t={t}
            language={language}
            onChangeLanguage={setLanguage}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 overflow-y-auto pb-16 lg:pb-0">
        {screen === 'chat' && (
          <ChatScreen
            t={t}
            conversation={activeConversation}
            subject={subject}
            onChangeSubject={setSubject}
            usage={usage}
            sending={sending}
            optimisticOutgoing={optimisticOutgoing}
            error={chatError}
            pendingImage={pendingImage}
            onClearPendingImage={() => setPendingImage(null)}
            onOpenImageSelection={() => setScreen('image-select')}
            onNewChat={handleNewChat}
            onSendMessage={handleSendMessage}
            onGoToVip={() => setScreen('vip')}
          />
        )}

        {screen === 'image-select' && (
          <ImageSelectionScreen
            t={t}
            usage={usage}
            onBack={() => setScreen('chat')}
            onGoToVip={() => setScreen('vip')}
            onSubmitImage={handleSubmitImageFromScreen}
          />
        )}

        {screen === 'history' && (
          <HistoryScreen
            t={t}
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={(conv) => {
              setActiveConversationId(conv.id);
              setScreen('chat');
            }}
            onNewChat={handleNewChat}
            onDeleteConversation={handleDeleteConversation}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            t={t}
            language={language}
            onChangeLanguage={setLanguage}
            theme={theme}
            onChangeTheme={setTheme}
          />
        )}

        {screen === 'vip' && (
          <VipScreen
            t={t}
            user={user}
            usage={usage}
            onVerifyServerStatus={handleVerifyVipServer}
            onTestSecurityLock={handleTestVipSecurity}
          />
        )}

        {screen === 'admin' && user.isAdmin && (
          <AdminScreen
            t={t}
            onPendingAlertsChange={setPendingAlertsCount}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            t={t}
            user={user}
            usage={usage}
            totalConversations={conversations.length}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#FAF9F6]/95 dark:bg-[#191817]/95 backdrop-blur-md border-t border-[#E6E2D8] dark:border-[#35332F] grid items-center ${
          user.isAdmin ? 'grid-cols-6' : 'grid-cols-5'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            screen === item.id || (screen === 'image-select' && item.id === 'chat');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active
                  ? 'text-[#C96442] dark:text-[#D97757]'
                  : 'text-[#6B6860] dark:text-[#9C978E]'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.id === 'admin' && pendingAlertsCount > 0 && (
                <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-mono tabular-nums flex items-center justify-center">
                  {pendingAlertsCount}
                </span>
              )}
              <span className="text-[10px] font-medium tracking-tight truncate max-w-[68px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
