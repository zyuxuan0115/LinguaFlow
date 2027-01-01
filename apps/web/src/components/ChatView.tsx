import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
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
  CheckCircle2,
  Hash,
  KeyRound,
  Languages,
  Loader2,
  PanelLeftOpen,
  Send,
  User,
  UserPlus,
  Users,
  X,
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
  onInviteMemberByEmail: (email: string) => Promise<void>;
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
  onInviteMemberByEmail,
  onOpenSettings,
  onTokenUsageUpdate,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [revealedOriginalIds, setRevealedOriginalIds] = useState<Set<string>>(
    new Set(),
  );
  const bottomRef = useRef<HTMLDivElement>(null);
  const inviteDialogRef = useRef<HTMLDialogElement>(null);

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

  useEffect(() => {
    const dialog = inviteDialogRef.current;
    if (!dialog) return;
    if (inviteOpen && !dialog.open) {
      setInviteFeedback(null);
      dialog.showModal();
    } else if (!inviteOpen && dialog.open) {
      dialog.close();
    }
  }, [inviteOpen]);

  const handleInviteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = inviteEmail.trim();
    if (!cleanEmail || inviting) return;
    setInviting(true);
    setInviteFeedback(null);
    try {
      await onInviteMemberByEmail(cleanEmail);
      setInviteEmail('');
      setInviteFeedback({
        ok: true,
        message: `已将 ${cleanEmail} 加入群聊！`,
      });
    } catch (err) {
      setInviteFeedback({
        ok: false,
        message: err instanceof Error ? err.message : '邀请失败',
      });
    } finally {
      setInviting(false);
    }
  };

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
              className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              title="展开侧边栏"
              aria-label="展开侧边栏"
            >
              <PanelLeftOpen className="w-4 h-4" />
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

        {room.type === 'group' && (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer shrink-0"
            title="通过邮箱邀请成员加入群聊"
          >
            <UserPlus className="w-3.5 h-3.5 text-indigo-300" />
            <span>邀请成员</span>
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

      {/* Group Members & Email Invite Dialog */}
      {room.type === 'group' && (
        <dialog
          ref={inviteDialogRef}
          onClose={() => setInviteOpen(false)}
          onClick={(e) => {
            if (e.target === inviteDialogRef.current) setInviteOpen(false);
          }}
          className="m-auto w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2 font-semibold text-white">
              <UserPlus className="w-4 h-4 text-indigo-400" />
              群成员与邮箱邀请 ({room.memberIds.length})
            </div>
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <label className="block text-xs font-medium text-slate-300">
                输入已注册用户的邮箱，直接拉入本群
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="flex-1 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white cursor-pointer shrink-0"
                >
                  {inviting ? '添加中...' : '邀请'}
                </button>
              </div>
              {inviteFeedback && (
                <div
                  className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${
                    inviteFeedback.ok
                      ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/15 border border-rose-500/30 text-rose-200'
                  }`}
                >
                  {inviteFeedback.ok && (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                  )}
                  <span>{inviteFeedback.message}</span>
                </div>
              )}
            </form>

            <div>
              <div className="text-xs font-medium text-slate-400 mb-2">
                当前成员
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {room.memberIds.map((uid) => {
                  const info = room.members?.[uid];
                  return (
                    <div
                      key={uid}
                      className="flex items-center justify-between rounded-lg bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-slate-200 truncate">
                        {info?.displayName || uid}
                        {uid === currentUser.uid ? ' (我)' : ''}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0 ml-2">
                        {info?.role === 'owner' ? '群主' : '成员'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
