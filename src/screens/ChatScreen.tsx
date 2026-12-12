import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Check, Copy, ImagePlus, Plus, X } from 'lucide-react';
import { BrandMark, ThinkingStar } from '../components/BrandLogo.tsx';
import { FormattedMessage } from '../components/FormattedMessage.tsx';
import { resolveAssetUrl } from '../lib/api.ts';
import type { Translations } from '../i18n/translations.ts';
import type { Conversation, SubjectMode, UsageInfo } from '../types.ts';

interface ChatScreenProps {
  t: Translations;
  conversation: Conversation | null;
  subject: SubjectMode;
  onChangeSubject: (subject: SubjectMode) => void;
  usage: UsageInfo;
  sending: boolean;
  optimisticOutgoing: {
    text: string;
    imagePreviewUrl?: string;
  } | null;
  error: string | null;
  pendingImage: {
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null;
  onClearPendingImage: () => void;
  onOpenImageSelection: () => void;
  onNewChat: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onGoToVip: () => void;
}

export function ChatScreen({
  t,
  conversation,
  subject,
  onChangeSubject,
  usage,
  sending,
  optimisticOutgoing,
  error,
  pendingImage,
  onClearPendingImage,
  onOpenImageSelection,
  onNewChat,
  onSendMessage,
  onGoToVip,
}: ChatScreenProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [conversation?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages.length, sending, optimisticOutgoing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!input.trim() && !pendingImage) return;
    const textToSend = input.trim();
    setInput('');
    await onSendMessage(textToSend);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const isLimitReached = !usage.isVip && (usage.remainingToday ?? 0) <= 0;
  const messages = conversation?.messages ?? [];

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#FAF9F6] dark:bg-[#191817]">
      {/* Claude-style Subtle Top Bar */}
      <div className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-[#E6E2D8] dark:border-[#35332F] bg-[#FAF9F6]/90 dark:bg-[#191817]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3F1EC] dark:bg-[#262522] overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: t.subjectAll },
              { id: 'math', label: t.subjectMath },
              { id: 'language', label: t.subjectLanguage },
              { id: 'science', label: t.subjectScience },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSubject(item.id)}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                subject === item.id
                  ? 'bg-white dark:bg-[#32302C] text-[#191918] dark:text-[#F2EFE9] shadow-xs font-semibold'
                  : 'text-[#6B6860] dark:text-[#9C978E] hover:text-[#191918] dark:hover:text-[#F2EFE9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <span className="text-xs font-medium text-[#6B6860] dark:text-[#9C978E] font-mono tabular-nums whitespace-nowrap">
            {usage.isVip
              ? t.unlimitedVip
              : `${t.remainingImages}: ${usage.remainingToday ?? 0}/${usage.dailyLimit ?? 4}`}
          </span>
          <button
            type="button"
            onClick={onNewChat}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F3F1EC] dark:bg-[#262522] dark:hover:bg-[#32302C] border border-[#E6E2D8] dark:border-[#35332F] text-xs font-medium text-[#191918] dark:text-[#F2EFE9] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.newChat}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Chat Feed */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        {isLimitReached && (
          <div className="max-w-3xl mx-auto mb-6 p-3.5 rounded-2xl bg-[#FFF7ED] dark:bg-[#2E2219] border border-[#F5D0B5] dark:border-[#5C3A24] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#7C3A1D] dark:text-[#F2C3A3]">
              {t.dailyLimitBanner}
            </p>
            <button
              type="button"
              onClick={onGoToVip}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#C96442] hover:bg-[#B85636] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {t.upgradePrompt}
            </button>
          </div>
        )}

        {messages.length === 0 && !sending ? (
          <div className="max-w-3xl mx-auto h-full flex flex-col items-center justify-center py-10">
            <div className="flex flex-col items-center text-center space-y-4">
              <BrandMark sizeClass="w-14 h-14" roundedClass="rounded-2xl" alt={t.appName} />
              <h1 className="font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#191918] dark:text-[#F2EFE9] tracking-tight text-balance">
                {t.emptyChatTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#6B6860] dark:text-[#9C978E] max-w-lg leading-relaxed">
                {t.emptyChatSubtitle}
              </p>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              if (isUser) {
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 bg-[#EFECE5] dark:bg-[#2B2926] text-[#191918] dark:text-[#F2EFE9]">
                      {msg.imageUrl && (
                        <div className="mb-2.5 rounded-xl overflow-hidden">
                          <img
                            src={resolveAssetUrl(msg.imageUrl)}
                            alt="Homework"
                            referrerPolicy="no-referrer"
                            className="max-h-64 w-auto object-contain rounded-xl"
                          />
                        </div>
                      )}
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-3.5"
                >
                  <BrandMark sizeClass="w-8 h-8" roundedClass="rounded-xl" alt={t.appName} />
                  <div className="flex-1 min-w-0 space-y-3 pt-0.5">
                    <FormattedMessage
                      content={msg.text}
                      copyLabel={t.copyAnswer}
                      copiedLabel={t.copied}
                    />
                    <div className="pt-2 border-t border-[#E6E2D8] dark:border-[#35332F] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#8C877D] font-mono tabular-nums">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium text-[#6B6860] hover:text-[#191918] dark:text-[#9C978E] dark:hover:text-[#F2EFE9] hover:bg-[#EFECE5] dark:hover:bg-[#2B2926] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{t.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.copyAnswer}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {sending && optimisticOutgoing && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex justify-end"
              >
                <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 bg-[#EFECE5] dark:bg-[#2B2926] text-[#191918] dark:text-[#F2EFE9]">
                  {optimisticOutgoing.imagePreviewUrl && (
                    <div className="mb-2.5 rounded-xl overflow-hidden">
                      <img
                        src={optimisticOutgoing.imagePreviewUrl}
                        alt="Homework"
                        referrerPolicy="no-referrer"
                        className="max-h-64 w-auto object-contain rounded-xl"
                      />
                    </div>
                  )}
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                    {optimisticOutgoing.text}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Spinning Warm-Brown Star Thinking Animation (disappears when answer arrives) */}
            <AnimatePresence>
              {sending && (
                <motion.div
                  key="thinking-star"
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-3 py-2"
                >
                  <div className="w-11 h-11 flex items-center justify-center shrink-0">
                    <ThinkingStar sizeClass="w-11 h-11" />
                  </div>
                  <motion.span
                    animate={{ opacity: [0.65, 1, 0.65] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                    className="text-sm font-medium text-[#6B6860] dark:text-[#B8B2A6]"
                  >
                    {t.solvingNow}
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <div className="max-w-3xl mx-auto mt-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
      </div>

      {/* Claude-Style Floating Rounded Composer */}
      <div className="shrink-0 px-4 sm:px-6 pb-4 pt-2 bg-[#FAF9F6] dark:bg-[#191817]">
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white dark:bg-[#262522] border border-[#E6E2D8] dark:border-[#35332F] shadow-sm p-2.5 sm:p-3 space-y-2.5"
          >
            {pendingImage && (
              <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-[#FAF9F6] dark:bg-[#191817] border border-[#E6E2D8] dark:border-[#35332F]">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={pendingImage.previewUrl}
                    alt={t.attachPreviewTag}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                  />
                  <span className="text-xs font-medium text-[#4B4842] dark:text-[#D5D0C5] truncate">
                    {t.attachPreviewTag}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClearPendingImage}
                  aria-label={t.removeImage}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#6B6860] hover:text-red-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit(e);
                }
              }}
              placeholder={t.inputPlaceholder}
              className="w-full px-2 py-1 bg-transparent text-[15px] text-[#191918] dark:text-[#F2EFE9] placeholder:text-[#9C978E] focus:outline-none resize-none"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenImageSelection}
                disabled={sending}
                title={t.mascotUploadTooltip}
                aria-label={t.mascotUploadTooltip}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F3F1EC] hover:bg-[#E8E4DA] dark:bg-[#32302C] dark:hover:bg-[#3E3B36] text-[#4B4842] dark:text-[#DFDBD2] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{t.mascotUploadLabel}</span>
              </button>

              <button
                type="submit"
                disabled={sending || (!input.trim() && !pendingImage)}
                aria-label={t.sendMessage}
                className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
