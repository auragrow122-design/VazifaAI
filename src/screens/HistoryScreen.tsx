import { useState } from 'react';
import { MessageSquare, Plus, Search, Trash2, Image as ImageIcon } from 'lucide-react';
import { resolveAssetUrl } from '../lib/api.ts';
import type { Translations } from '../i18n/translations.ts';
import type { Conversation } from '../types.ts';

interface HistoryScreenProps {
  t: Translations;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (conv: Conversation) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => Promise<void>;
}

export function HistoryScreen({
  t,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
}: HistoryScreenProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = conversations.filter((conv) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  });

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteConversation(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
            {t.historyTitle}
          </h1>
          <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mt-1">
            {t.historySubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newChat}</span>
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#8C877D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchHistoryPlaceholder}
          className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] text-sm text-[#191918] dark:text-[#F2EFE9] placeholder:text-[#9C978E] focus:outline-none focus:ring-2 focus:ring-[#C96442]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F3F1EC] dark:bg-[#282724] text-[#6B6860] dark:text-[#9C978E] flex items-center justify-center mx-auto">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-[#191918] dark:text-[#F2EFE9]">
            {t.historyEmptyTitle}
          </h2>
          <p className="text-sm text-[#6B6860] dark:text-[#9C978E] max-w-md mx-auto">
            {t.historyEmptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((conv) => {
            const imageCount = conv.messages.filter((m) => Boolean(m.imageUrl)).length;
            const firstImage = resolveAssetUrl(conv.messages.find((m) => m.imageUrl)?.imageUrl);
            const isActive = conv.id === activeConversationId;

            return (
              <div
                key={conv.id}
                className={`bg-white dark:bg-[#21201E] border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isActive
                    ? 'border-[#C96442] dark:border-[#D97757]'
                    : 'border-[#E6E2D8] dark:border-[#35332F]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectConversation(conv)}
                  className="flex items-start gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={conv.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#E6E2D8] dark:border-[#35332F]"
                    />
                  ) : (
                    <span className="w-12 h-12 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#6B6860] dark:text-[#9C978E] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-semibold text-[#191918] dark:text-[#F2EFE9] truncate">
                      {conv.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6B6860] dark:text-[#9C978E] tabular-nums">
                      <span>
                        {conv.messages.length} {t.messagesCount}
                      </span>
                      {imageCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon className="w-3 h-3" />
                            {imageCount}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(conv.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0 justify-end">
                  {confirmDeleteId === conv.id ? (
                    <>
                      <button
                        type="button"
                        disabled={deletingId === conv.id}
                        onClick={() => handleConfirmDelete(conv.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {t.confirmDelete}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F3F1EC] hover:bg-[#E8E4DA] dark:bg-[#282724] dark:hover:bg-[#32302C] text-[#191918] dark:text-[#F2EFE9] text-xs font-medium cursor-pointer whitespace-nowrap"
                      >
                        {t.cancelDelete}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectConversation(conv)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#F3F1EC] hover:bg-[#E8E4DA] dark:bg-[#282724] dark:hover:bg-[#32302C] text-xs font-semibold text-[#191918] dark:text-[#F2EFE9] cursor-pointer whitespace-nowrap"
                      >
                        {t.openConversation}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(conv.id)}
                        aria-label={t.deleteConversation}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B6860] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
