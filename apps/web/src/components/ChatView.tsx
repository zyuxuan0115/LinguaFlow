import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  getLanguageOption,
  resolveSupportedLanguage,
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
import { getUiStrings } from '../lib/i18n';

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

export function getRoomTitle(
  room: ChatRoom,
  currentUid: string,
  langCode?: string,
): string {
  const t = getUiStrings(langCode);
  if (room.type === 'group') return room.name || t.unnamedGroup;
  const otherId = room.memberIds.find((id) => id !== currentUid);
  if (otherId && room.members?.[otherId]?.displayName) {
    return room.members[otherId].displayName;
  }
  return t.dmLabel;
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

  const userLangCode = resolveSupportedLanguage(currentUser.preferredLanguage);
  const t = getUiStrings(userLangCode);

  const { translations, translatingIds, error, clearError } = useAutoTranslate({
    messages,
    currentUid: currentUser.uid,
    targetLanguage: userLangCode,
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
        message: t.invitedSuccess(cleanEmail),
      });
    } catch (err) {
      setInviteFeedback({
        ok: false,
        message: err instanceof Error ? err.message : t.inviteFailed,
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

  const targetLang = getLanguageOption(userLangCode);
  const hasApiKey = Boolean(settings.apiKey.trim());

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[#F3E8EB]">
      {/* Header */}
      <header className="h-16 px-4 md:px-5 border-b border-[#DBC1AD]/60 flex items-center justify-between gap-3 bg-[#FAF4F5]/95 backdrop-blur-xs shrink-0">
        <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="w-8 h-8 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/45 border border-[#928490]/30 text-[#433E49] flex items-center justify-center transition cursor-pointer shrink-0"
              title={t.expandSidebar}
              aria-label={t.expandSidebar}
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-[#DBC1AD]/45 border border-[#DBC1AD]/80 flex items-center justify-center text-[#433E49] shrink-0">
            {room.type === 'group' ? (
              <Hash className="w-4 h-4" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-[#433E49] truncate">
              {getRoomTitle(room, currentUser.uid, userLangCode)}
            </h2>
            <div className="flex items-center gap-2 text-xs text-[#7C707D]">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3 h-3" />
                {t.memberCount(room.memberIds.length)}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#433E49] font-medium">
                <Languages className="w-3 h-3 text-[#928490]" />
                {t.receivingLang(targetLang.nativeName)}
              </span>
            </div>
          </div>
        </div>

        {room.type === 'group' && (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/50 border border-[#928490]/30 text-xs font-medium text-[#433E49] transition cursor-pointer shrink-0"
            title={t.inviteMembersTooltip}
          >
            <UserPlus className="w-3.5 h-3.5 text-[#928490]" />
            <span>{t.inviteMembersBtn}</span>
          </button>
        )}
      </header>

      {/* Non-blocking BYOK banner when no API Key */}
      {!hasApiKey && (
        <div className="px-5 py-2.5 bg-[#DBC1AD]/40 border-b border-[#DBC1AD]/80 flex items-center justify-between gap-3 text-xs text-[#433E49] shrink-0">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#433E49] shrink-0" />
            <span>{t.noApiKeyBanner}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-3 py-1 rounded-md bg-[#433E49] hover:bg-[#322E37] text-[#F3E8EB] font-medium whitespace-nowrap cursor-pointer transition"
          >
            {t.goConfigureKey}
          </button>
        </div>
      )}

      {/* Translation error banner */}
      {error && (
        <div className="px-5 py-2 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-3 text-xs text-rose-800 shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{t.translationFailed(error)}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="underline hover:text-rose-950 cursor-pointer"
          >
            {t.dismiss}
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-[#7C707D] text-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#DBC1AD]/30 border border-[#DBC1AD]/60 flex items-center justify-center mb-3">
              <Languages className="w-7 h-7 text-[#928490]" />
            </div>
            <p className="text-[#433E49] font-medium">{t.emptyMessagesTitle}</p>
            <p className="text-xs text-[#928490] mt-1">
              {t.emptyMessagesSubtitle}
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
                <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-[#7C707D]">
                  {!isMine && (
                    <span className="font-semibold text-[#433E49]">
                      {msg.senderName}
                    </span>
                  )}
                  <span>{timeStr}</span>
                </div>

                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                    isMine
                      ? 'bg-[#433E49] text-[#F3E8EB] rounded-br-sm'
                      : 'bg-white text-[#433E49] border border-[#DBC1AD]/70 rounded-bl-sm'
                  }`}
                >
                  <div className="whitespace-pre-wrap break-words">
                    {displayText}
                  </div>

                  {isTranslating && (
                    <div
                      className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] ${
                        isMine ? 'text-[#DBC1AD]' : 'text-[#928490]'
                      }`}
                    >
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {t.translatingWith(settings.model)}
                    </div>
                  )}

                  {hasDistinctTranslation && (
                    <div
                      className={`mt-2 pt-1.5 border-t flex items-center justify-between gap-3 text-[11px] ${
                        isMine
                          ? 'border-[#F3E8EB]/20 text-[#DBC1AD]'
                          : 'border-[#DBC1AD]/50 text-[#928490]'
                      }`}
                    >
                      <span>
                        {t.translatedFrom(entry.detectedLanguage)}
                        {entry.fromCache
                          ? ` · ${t.localCacheTag}`
                          : ` · ${entry.model}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleOriginal(msg.id)}
                        className={`underline cursor-pointer ${
                          isMine
                            ? 'hover:text-white'
                            : 'hover:text-[#433E49]'
                        }`}
                      >
                        {showOriginal ? t.hideOriginal : t.showOriginal}
                      </button>
                    </div>
                  )}

                  {hasDistinctTranslation && showOriginal && (
                    <div
                      className={`mt-1.5 rounded-lg px-2.5 py-1.5 text-xs whitespace-pre-wrap break-words ${
                        isMine
                          ? 'bg-black/20 text-[#F3E8EB]/90'
                          : 'bg-[#F3E8EB]/80 text-[#433E49]/85'
                      }`}
                    >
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
      <div className="p-4 border-t border-[#DBC1AD]/60 bg-[#FAF4F5]/90 shrink-0">
        <div className="flex items-end gap-2.5 rounded-2xl border border-[#928490]/35 bg-white px-3 py-2 focus-within:border-[#433E49] transition shadow-xs">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.composerPlaceholder(targetLang.nativeName)}
            className="flex-1 resize-none bg-transparent py-1.5 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none max-h-32"
          />
          <button
            type="button"
            disabled={!draft.trim() || sending}
            onClick={handleSend}
            className="p-2 rounded-xl bg-[#433E49] hover:bg-[#322E37] disabled:opacity-35 text-[#F3E8EB] transition cursor-pointer shrink-0"
            aria-label={t.sendMessageAria}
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
          className="m-auto w-full max-w-md rounded-2xl border border-[#DBC1AD] bg-[#FAF4F5] p-0 text-[#433E49] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#DBC1AD]/60 px-5 py-4">
            <div className="flex items-center gap-2 font-semibold text-[#433E49]">
              <UserPlus className="w-4 h-4 text-[#928490]" />
              {t.groupMembersTitle(room.memberIds.length)}
            </div>
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-lg p-1 text-[#7C707D] hover:bg-[#DBC1AD]/35 hover:text-[#433E49] cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <label className="block text-xs font-medium text-[#433E49]">
                {t.inviteByEmailLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="flex-1 rounded-lg bg-white border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
                />
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-4 py-2 rounded-lg bg-[#433E49] hover:bg-[#322E37] disabled:opacity-50 text-sm font-medium text-[#F3E8EB] cursor-pointer shrink-0"
                >
                  {inviting ? t.addingBtn : t.inviteBtn}
                </button>
              </div>
              {inviteFeedback && (
                <div
                  className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${
                    inviteFeedback.ok
                      ? 'bg-[#DBC1AD]/35 border border-[#DBC1AD] text-[#433E49]'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  {inviteFeedback.ok && (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#433E49]" />
                  )}
                  <span>{inviteFeedback.message}</span>
                </div>
              )}
            </form>

            <div>
              <div className="text-xs font-medium text-[#7C707D] mb-2">
                {t.currentMembersHeading}
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {room.memberIds.map((uid) => {
                  const info = room.members?.[uid];
                  return (
                    <div
                      key={uid}
                      className="flex items-center justify-between rounded-lg bg-white border border-[#DBC1AD]/50 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#433E49] truncate">
                        {info?.displayName || uid}
                        {uid === currentUser.uid ? t.meSuffix : ''}
                      </span>
                      <span className="text-[11px] text-[#928490] shrink-0 ml-2">
                        {info?.role === 'owner' ? t.ownerRole : t.memberRole}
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
