import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  getLanguageOption,
  type ByokSettings,
  type ChatMessage,
  type ChatRoom,
  type TokenUsage,
  type UserProfile,
} from '@linguaflow/core';
import {
  AlertTriangle,
  Check,
  Copy,
  Hash,
  KeyRound,
  Languages,
  Loader2,
  PanelLeftOpen,
  Send,
  User,
  Users,
} from 'lucide-react';
import { useAutoTranslate } from '../hooks/useAutoTranslate';

interface ChatViewProps {
  room: ChatRoom;
  messages: ChatMessage[];
  currentUser: UserProfile;
  settings: ByokSettings;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onOpenSettings: () => void;
  onTokenUsageUpdate: (usage: TokenUsage) => void;
}

export function getRoomTitle(room: ChatRoom, currentUid: string): string {
  if (room.type === 'group') return room.name || '未命名群聊';
  const otherId = room.memberIds.find((id) => id !== currentUid);
  if (otherId && room.members?.[otherId]?.displayName) {
    return room.members[otherId].displayName;
  }
  return '私聊';
}

export function ChatView({
  room,
  messages,
  currentUser,
  settings,
  sidebarOpen,
  onToggleSidebar,
  onSendMessage,
  onOpenSettings,
  onTokenUsageUpdate,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [revealedOriginalIds, setRevealedOriginalIds] = useState<Set<string>>(
    new Set(),
  );
  const bottomRef = useRef<HTMLDivElement>(null);

  const { translations, translatingIds, error, clearError } = useAutoTranslate({
    messages,
    currentUid: currentUser.uid,
    targetLanguage: currentUser.preferredLanguage,
    settings,
    onTokenUsageUpdate,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, room.id]);

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      setDraft('');
      await onSendMessage(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleSend();
    }
  };

  const toggleOriginal = (id: string) => {
    setRevealedOriginalIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyInviteCode = async () => {
    if (!room.inviteCode) return;
    await navigator.clipboard.writeText(room.inviteCode);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const targetLang = getLanguageOption(currentUser.preferredLanguage);
  const hasApiKey = Boolean(settings.apiKey.trim());

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full bg-slate-950">
      {/* Header */}
      <header className="h-16 px-4 md:px-5 border-b border-slate-800/80 flex items-center justify-between gap-3 bg-slate-900/50 shrink-0">
        <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="p-2 -ml-1 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer shrink-0"
              title="展开侧边栏"
              aria-label="展开侧边栏"
            >
              <PanelLeftOpen className="w-5 h-5" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300 shrink-0">
            {room.type === 'group' ? (
              <Hash className="w-4 h-4" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-white truncate">
              {getRoomTitle(room, currentUser.uid)}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3 h-3" />
                {room.memberIds.length} 人
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-indigo-300">
                <Languages className="w-3 h-3" />
                接收语言：{targetLang.nativeName}
              </span>
            </div>
          </div>
        </div>

        {room.type === 'group' && room.inviteCode && (
          <button
            type="button"
            onClick={copyInviteCode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 transition cursor-pointer shrink-0"
            title="复制群聊邀请码"
          >
            <span className="text-slate-400 font-sans">邀请码</span>
            <span className="font-semibold tracking-wider text-indigo-300">
              {room.inviteCode}
            </span>
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
        )}
      </header>

      {/* Non-blocking BYOK banner when no API Key */}
      {!hasApiKey && (
        <div className="px-5 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between gap-3 text-xs text-amber-200 shrink-0">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              当前未填写个人 Gemini API Key，消息将显示原文。填入你自己的 Key 即可开启自动翻译。
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-3 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-100 font-medium whitespace-nowrap cursor-pointer"
          >
            去设置 Key
          </button>
        </div>
      )}

      {/* Translation error banner */}
      {error && (
        <div className="px-5 py-2 bg-rose-500/15 border-b border-rose-500/25 flex items-center justify-between gap-3 text-xs text-rose-200 shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Gemini 翻译失败：{error}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="underline hover:text-white cursor-pointer"
          >
            忽略
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-sm">
            <Languages className="w-10 h-10 mb-3 text-slate-700" />
            <p>还没有消息，用你的母语发送第一条吧！</p>
            <p className="text-xs text-slate-600 mt-1">
              对方会自动用自己的 Gemini Key 翻译成他们选择的语言。
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUser.uid;
            const entry = translations[msg.id];
            const isTranslating = translatingIds.has(msg.id);
            const hasDistinctTranslation =
              Boolean(entry) &&
              !entry.skipped &&
              entry.translatedText.trim() !== msg.originalText.trim();
            const showOriginal = revealedOriginalIds.has(msg.id);

            const displayText = hasDistinctTranslation
              ? entry.translatedText
              : msg.originalText;

            const timeStr = new Date(msg.createdAtMs).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-400">
                  {!isMine && (
                    <span className="font-medium text-slate-300">
                      {msg.senderName}
                    </span>
                  )}
                  <span>{timeStr}</span>
                </div>

                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    isMine
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-slate-800/90 text-slate-100 border border-slate-700/60 rounded-bl-sm'
                  }`}
                >
                  <div className="whitespace-pre-wrap break-words">
                    {displayText}
                  </div>

                  {isTranslating && (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-indigo-200/80">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      正在使用 {settings.model} 翻译...
                    </div>
                  )}

                  {hasDistinctTranslation && (
                    <div
                      className={`mt-2 pt-1.5 border-t flex items-center justify-between gap-3 text-[11px] ${
                        isMine
                          ? 'border-indigo-500/50 text-indigo-200'
                          : 'border-slate-700/70 text-slate-400'
                      }`}
                    >
                      <span>
                        已译自 {entry.detectedLanguage}
                        {entry.fromCache ? ' · 本地缓存' : ` · ${entry.model}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleOriginal(msg.id)}
                        className="underline hover:text-white cursor-pointer"
                      >
                        {showOriginal ? '隐藏原文' : '查看原文'}
                      </button>
                    </div>
                  )}

                  {hasDistinctTranslation && showOriginal && (
                    <div className="mt-1.5 rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-300 whitespace-pre-wrap break-words">
                      {msg.originalText}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/40 shrink-0">
        <div className="flex items-end gap-2.5 rounded-2xl border border-slate-700/80 bg-slate-900 px-3 py-2 focus-within:border-indigo-500 transition">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`用 ${targetLang.nativeName} 输入消息… (Enter 发送，Shift+Enter 换行)`}
            className="flex-1 resize-none bg-transparent py-1.5 text-sm text-white placeholder:text-slate-500 focus:outline-none max-h-32"
          />
          <button
            type="button"
            disabled={!draft.trim() || sending}
            onClick={handleSend}
            className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition cursor-pointer shrink-0"
            aria-label="发送消息"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
