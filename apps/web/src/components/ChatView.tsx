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
  ShieldCheck,
  Trash2,
  User,
  UserMinus,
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
  onRemoveGroupMember: (targetUid: string) => Promise<void>;
  onPromoteGroupMember: (targetUid: string) => Promise<void>;
  onDemoteSelfToMember: () => Promise<void>;
  onDeleteGroup: () => Promise<void>;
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
  onRemoveGroupMember,
  onPromoteGroupMember,
  onDemoteSelfToMember,
  onDeleteGroup,
  onOpenSettings,
  onTokenUsageUpdate,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);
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
      setConfirmDelete(false);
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

  const ownerUids = room.memberIds.filter(
    (uid) => room.members?.[uid]?.role === 'owner',
  );
  const isCurrentUserOwner = ownerUids.includes(currentUser.uid);
  const canStepDown = isCurrentUserOwner && ownerUids.length >= 2;

  const handlePromote = async (uid: string, displayName: string) => {
    setBusyUid(uid);
    setInviteFeedback(null);
    try {
      await onPromoteGroupMember(uid);
      setInviteFeedback({ ok: true, message: t.promotedSuccess(displayName) });
    } catch (err) {
      setInviteFeedback({
        ok: false,
        message: err instanceof Error ? err.message : t.actionFailed,
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleRemove = async (uid: string, displayName: string) => {
    setBusyUid(uid);
    setInviteFeedback(null);
    try {
      await onRemoveGroupMember(uid);
      setInviteFeedback({ ok: true, message: t.removedSuccess(displayName) });
    } catch (err) {
      setInviteFeedback({
        ok: false,
        message: err instanceof Error ? err.message : t.actionFailed,
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleStepDown = async () => {
    setBusyUid(currentUser.uid);
    setInviteFeedback(null);
    try {
      await onDemoteSelfToMember();
      setInviteFeedback({ ok: true, message: t.steppedDownSuccess });
    } catch (err) {
      setInviteFeedback({
        ok: false,
        message: err instanceof Error ? err.message : t.actionFailed,
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleDeleteGroup = async () => {
    setDeletingGroup(true);
    setInviteFeedback(null);
    try {
      await onDeleteGroup();
      setInviteOpen(false);
    } catch (err) {
      setInviteFeedback({
        ok: false,
        message: err instanceof Error ? err.message : t.actionFailed,
      });
    } finally {
      setDeletingGroup(false);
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
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[#433E49]">
      {/* Header */}
      <header className="h-16 px-4 md:px-5 border-b border-[#928490]/25 flex items-center justify-between gap-3 bg-[#3B3640]/95 backdrop-blur-xs shrink-0">
        <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="w-8 h-8 rounded-lg bg-[#433E49] hover:bg-[#524C59] border border-[#928490]/35 text-[#F3E8EB] flex items-center justify-center transition cursor-pointer shrink-0"
              title={t.expandSidebar}
              aria-label={t.expandSidebar}
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-[#DBC1AD]/20 border border-[#DBC1AD]/40 flex items-center justify-center text-[#DBC1AD] shrink-0">
            {room.type === 'group' ? (
              <Hash className="w-4 h-4" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-[#F3E8EB] truncate">
              {getRoomTitle(room, currentUser.uid, userLangCode)}
            </h2>
            <div className="flex items-center gap-2 text-xs text-[#928490]">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3 h-3" />
                {t.memberCount(room.memberIds.length)}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#DBC1AD] font-medium">
                <Languages className="w-3 h-3" />
                {t.receivingLang(targetLang.nativeName)}
              </span>
            </div>
          </div>
        </div>

        {room.type === 'group' && (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#433E49] hover:bg-[#524C59] border border-[#928490]/35 text-xs font-medium text-[#F3E8EB] transition cursor-pointer shrink-0"
            title={t.inviteMembersTooltip}
          >
            <UserPlus className="w-3.5 h-3.5 text-[#DBC1AD]" />
            <span>{t.inviteMembersBtn}</span>
          </button>
        )}
      </header>

      {/* Non-blocking BYOK banner when no API Key */}
      {!hasApiKey && (
        <div className="px-5 py-2.5 bg-[#DBC1AD]/20 border-b border-[#DBC1AD]/35 flex items-center justify-between gap-3 text-xs text-[#F3E8EB] shrink-0">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#DBC1AD] shrink-0" />
            <span>{t.noApiKeyBanner}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-3 py-1 rounded-md bg-[#DBC1AD] hover:bg-[#E6D0BF] text-[#433E49] font-semibold whitespace-nowrap cursor-pointer transition"
          >
            {t.goConfigureKey}
          </button>
        </div>
      )}

      {/* Translation error banner */}
      {error && (
        <div className="px-5 py-2 bg-rose-500/20 border-b border-rose-400/30 flex items-center justify-between gap-3 text-xs text-rose-100 shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
            <span>{t.translationFailed(error)}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="underline hover:text-white cursor-pointer"
          >
            {t.dismiss}
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-[#928490] text-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#36323B] border border-[#928490]/30 flex items-center justify-center mb-3">
              <Languages className="w-7 h-7 text-[#DBC1AD]" />
            </div>
            <p className="text-[#F3E8EB] font-medium">{t.emptyMessagesTitle}</p>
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
                <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-[#928490]">
                  {!isMine && (
                    <span className="font-semibold text-[#DBC1AD]">
                      {msg.senderName}
                    </span>
                  )}
                  <span>{timeStr}</span>
                </div>

                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    isMine
                      ? 'bg-[#DBC1AD] text-[#433E49] rounded-br-sm'
                      : 'bg-[#26232B] text-[#E2DDE4] border border-[#928490]/25 rounded-bl-sm'
                  }`}
                >
                  <div className="whitespace-pre-wrap break-words">
                    {displayText}
                  </div>

                  {isTranslating && (
                    <div
                      className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] ${
                        isMine ? 'text-[#6E636E]' : 'text-[#A99FA9]'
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
                          ? 'border-[#433E49]/15 text-[#5D545E]'
                          : 'border-[#928490]/25 text-[#A99FA9]'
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
                        className={`underline cursor-pointer font-medium ${
                          isMine
                            ? 'hover:text-[#433E49]'
                            : 'hover:text-[#F3E8EB]'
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
                          ? 'bg-[#433E49]/10 text-[#433E49]'
                          : 'bg-black/30 text-[#CBC4CE]'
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
      <div className="p-4 border-t border-[#928490]/25 bg-[#3B3640] shrink-0">
        <div className="flex items-end gap-2.5 rounded-2xl border border-[#C9AD98] bg-[#DBC1AD] px-3 py-2 focus-within:border-[#F3E8EB] transition shadow-xs">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.composerPlaceholder(targetLang.nativeName)}
            className="flex-1 resize-none bg-transparent py-1.5 text-sm text-[#433E49] placeholder:text-[#6E5F56] focus:outline-none max-h-32"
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
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {room.memberIds.map((uid) => {
                  const info = room.members?.[uid];
                  const name = info?.displayName || uid;
                  const isOwner = info?.role === 'owner';
                  const isMe = uid === currentUser.uid;
                  const isBusy = busyUid === uid;

                  return (
                    <div
                      key={uid}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#DBC1AD]/50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="font-medium text-[#433E49] truncate">
                          {name}
                          {isMe ? t.meSuffix : ''}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                            isOwner
                              ? 'bg-[#DBC1AD]/55 text-[#433E49]'
                              : 'bg-[#F3E8EB] text-[#7C707D]'
                          }`}
                        >
                          {isOwner ? t.ownerRole : t.memberRole}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Owner can promote non-owner members and remove non-owner members */}
                        {isCurrentUserOwner && !isMe && !isOwner && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handlePromote(uid, name)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F3E8EB] hover:bg-[#DBC1AD]/55 text-[#433E49] text-[11px] font-medium transition cursor-pointer disabled:opacity-50"
                              title={t.promoteToOwnerBtn}
                            >
                              <ShieldCheck className="w-3 h-3" />
                              <span>{t.promoteToOwnerBtn}</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRemove(uid, name)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-medium transition cursor-pointer disabled:opacity-50"
                              title={t.removeMemberBtn}
                            >
                              <UserMinus className="w-3 h-3" />
                              <span>{t.removeMemberBtn}</span>
                            </button>
                          </>
                        )}

                        {/* Owner can demote themselves to member ONLY if another owner exists */}
                        {isCurrentUserOwner && isMe && isOwner && (
                          <button
                            type="button"
                            disabled={!canStepDown || isBusy}
                            onClick={handleStepDown}
                            className="px-2 py-1 rounded-md bg-[#F3E8EB] hover:bg-[#DBC1AD]/55 text-[#433E49] text-[11px] font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title={
                              canStepDown
                                ? t.stepDownToMemberBtn
                                : t.soleOwnerHint
                            }
                          >
                            {t.stepDownToMemberBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {isCurrentUserOwner && (
              <div className="pt-4 border-t border-[#DBC1AD]/60">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="w-full py-2 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.deleteGroupBtn}</span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-2.5">
                    <p className="text-xs text-rose-800 leading-relaxed">
                      {t.deleteGroupConfirmPrompt}
                    </p>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={deletingGroup}
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-100/50 border border-rose-200 text-xs text-[#433E49] cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="button"
                        disabled={deletingGroup}
                        onClick={handleDeleteGroup}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-xs font-medium text-white cursor-pointer"
                      >
                        {deletingGroup
                          ? t.deletingGroupBtn
                          : t.confirmDeleteGroupBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
}
