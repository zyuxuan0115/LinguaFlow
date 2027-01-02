import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  getLanguageOption,
  resolveSupportedLanguage,
  type ByokSettings,
  type ChatMessage,
  type ChatRoom,
  type InviteMemberResult,
  type PendingGroupInvite,
  type TokenUsage,
  type UserProfile,
} from '@linguaflow/core';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Hash,
  ImagePlus,
  KeyRound,
  Languages,
  Loader2,
  Mail,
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
import { compressImageToDataUrl } from '../lib/imageUtils';

interface ChatViewProps {
  room: ChatRoom;
  messages: ChatMessage[];
  pendingInvites: PendingGroupInvite[];
  currentUser: UserProfile;
  settings: ByokSettings;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onSendMessage: (text: string, imageDataUrl?: string | null) => Promise<void>;
  onInviteMemberByEmail: (email: string) => Promise<InviteMemberResult>;
  onCancelPendingInvite: (inviteId: string) => Promise<void>;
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
  pendingInvites,
  currentUser,
  settings,
  sidebarOpen,
  onToggleSidebar,
  onSendMessage,
  onInviteMemberByEmail,
  onCancelPendingInvite,
  onRemoveGroupMember,
  onPromoteGroupMember,
  onDemoteSelfToMember,
  onDeleteGroup,
  onOpenSettings,
  onTokenUsageUpdate,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [processingImage, setProcessingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);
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
  const lightboxDialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    setPendingImage(null);
    setImageError(null);
  }, [room.id]);

  useEffect(() => {
    const dialog = lightboxDialogRef.current;
    if (!dialog) return;
    if (lightboxSrc && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxSrc && dialog.open) {
      dialog.close();
    }
  }, [lightboxSrc]);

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

  const buildInviteSignupUrl = (email: string, groupName: string) => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const qs = new URLSearchParams({
      inviteEmail: email,
      group: groupName,
    });
    return `${base}?${qs.toString()}`;
  };

  const buildMailtoHref = (email: string, groupName: string) => {
    const link = buildInviteSignupUrl(email, groupName);
    const subject = encodeURIComponent(t.inviteEmailSubject(groupName));
    const body = encodeURIComponent(
      t.inviteEmailBody(currentUser.displayName, groupName, link),
    );
    return `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
  };

  const handleCopyInviteLink = async (invite: PendingGroupInvite) => {
    const url = buildInviteSignupUrl(invite.email, invite.groupName);
    await navigator.clipboard.writeText(url);
    setCopiedInviteId(invite.id);
    window.setTimeout(() => setCopiedInviteId(null), 1800);
  };

  const handleInviteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = inviteEmail.trim();
    if (!cleanEmail || inviting) return;
    setInviting(true);
    setInviteFeedback(null);
    try {
      const result = await onInviteMemberByEmail(cleanEmail);
      setInviteEmail('');
      setInviteFeedback({
        ok: true,
        message:
          result.status === 'pending_registration'
            ? t.pendingInviteSaved(result.email)
            : t.invitedSuccess(result.email),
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

  const handleImageFile = async (file: File) => {
    setImageError(null);
    setProcessingImage(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPendingImage(dataUrl);
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : t.imageProcessFailed,
      );
    } finally {
      setProcessingImage(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void handleImageFile(file);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleImageFile(file);
          return;
        }
      }
    }
  };

  const handleSend = async () => {
    const trimmed = draft.trim();
    if ((!trimmed && !pendingImage) || sending || processingImage) return;
    setSending(true);
    setImageError(null);
    const imageToSend = pendingImage;
    try {
      setDraft('');
      setPendingImage(null);
      await onSendMessage(trimmed, imageToSend);
    } catch (err) {
      setDraft(trimmed);
      setPendingImage(imageToSend);
      setImageError(
        err instanceof Error ? err.message : t.actionFailed,
      );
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
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[var(--lf-bg)]">
      {/* Header */}
      <header className="h-16 px-4 md:px-5 border-b border-[var(--lf-border)] flex items-center justify-between gap-3 bg-[var(--lf-header)] backdrop-blur-xs shrink-0">
        <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="w-8 h-8 rounded-lg bg-[var(--lf-control)] hover:bg-[var(--lf-control-hover)] border border-[var(--lf-border)] text-[var(--lf-text)] flex items-center justify-center transition cursor-pointer shrink-0"
              title={t.expandSidebar}
              aria-label={t.expandSidebar}
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-[var(--lf-accent-soft)] border border-[var(--lf-accent-border)] flex items-center justify-center text-[var(--lf-accent)] shrink-0">
            {room.type === 'group' ? (
              <Hash className="w-4 h-4" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-[var(--lf-text)] truncate">
              {getRoomTitle(room, currentUser.uid, userLangCode)}
            </h2>
            <div className="flex items-center gap-2 text-xs text-[var(--lf-text-muted)]">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3 h-3" />
                {t.memberCount(room.memberIds.length)}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[var(--lf-accent)] font-medium">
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--lf-control)] hover:bg-[var(--lf-control-hover)] border border-[var(--lf-border)] text-xs font-medium text-[var(--lf-text)] transition cursor-pointer shrink-0"
            title={t.inviteMembersTooltip}
          >
            <UserPlus className="w-3.5 h-3.5 text-[var(--lf-accent)]" />
            <span>{t.inviteMembersBtn}</span>
          </button>
        )}
      </header>

      {/* Non-blocking BYOK banner when no API Key */}
      {!hasApiKey && (
        <div className="px-5 py-2.5 bg-[var(--lf-banner-bg)] border-b border-[var(--lf-banner-border)] flex items-center justify-between gap-3 text-xs text-[var(--lf-text)] shrink-0">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--lf-accent)] shrink-0" />
            <span>{t.noApiKeyBanner}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-3 py-1 rounded-md bg-[var(--lf-accent)] hover:bg-[var(--lf-accent-hover)] text-[var(--lf-accent-fg)] font-semibold whitespace-nowrap cursor-pointer transition"
          >
            {t.goConfigureKey}
          </button>
        </div>
      )}

      {/* Translation error banner */}
      {error && (
        <div className="px-5 py-2 bg-rose-500/15 border-b border-rose-400/30 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-100 shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{t.translationFailed(error)}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="underline cursor-pointer"
          >
            {t.dismiss}
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-[var(--lf-text-muted)] text-sm">
            <div className="w-14 h-14 rounded-2xl bg-[var(--lf-sidebar)] border border-[var(--lf-border)] flex items-center justify-center mb-3">
              <Languages className="w-7 h-7 text-[var(--lf-accent)]" />
            </div>
            <p className="text-[var(--lf-text)] font-medium">
              {t.emptyMessagesTitle}
            </p>
            <p className="text-xs text-[var(--lf-text-muted)] mt-1">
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
                <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-[var(--lf-text-muted)]">
                  {!isMine && (
                    <span className="font-semibold text-[var(--lf-accent)]">
                      {msg.senderName}
                    </span>
                  )}
                  <span>{timeStr}</span>
                </div>

                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    isMine
                      ? 'bg-[var(--lf-bubble-mine-bg)] text-[var(--lf-bubble-mine-fg)] rounded-br-sm'
                      : 'bg-[var(--lf-bubble-other-bg)] text-[var(--lf-bubble-other-fg)] border border-[var(--lf-bubble-other-border)] rounded-bl-sm'
                  }`}
                >
                  {msg.imageDataUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxSrc(msg.imageDataUrl!)}
                      className={`block overflow-hidden rounded-xl cursor-zoom-in ${
                        displayText ? 'mb-2' : ''
                      }`}
                    >
                      <img
                        src={msg.imageDataUrl}
                        alt="Attached"
                        loading="lazy"
                        className="max-h-72 max-w-full rounded-xl object-contain"
                      />
                    </button>
                  )}

                  {displayText && (
                    <div className="whitespace-pre-wrap break-words">
                      {displayText}
                    </div>
                  )}

                  {isTranslating && (
                    <div
                      className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] ${
                        isMine
                          ? 'text-[var(--lf-bubble-mine-meta)]'
                          : 'text-[var(--lf-bubble-other-meta)]'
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
                          ? 'border-black/15 text-[var(--lf-bubble-mine-meta)]'
                          : 'border-[var(--lf-bubble-other-border)] text-[var(--lf-bubble-other-meta)]'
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
                        className="underline cursor-pointer font-medium hover:opacity-80"
                      >
                        {showOriginal ? t.hideOriginal : t.showOriginal}
                      </button>
                    </div>
                  )}

                  {hasDistinctTranslation && showOriginal && (
                    <div
                      className={`mt-1.5 rounded-lg px-2.5 py-1.5 text-xs whitespace-pre-wrap break-words ${
                        isMine
                          ? 'bg-[var(--lf-bubble-mine-orig-bg)] text-[var(--lf-bubble-mine-fg)]'
                          : 'bg-[var(--lf-bubble-other-orig-bg)] text-[var(--lf-bubble-other-fg)]'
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
      <div className="p-4 border-t border-[var(--lf-border)] bg-[var(--lf-header)] shrink-0 space-y-2">
        {imageError && (
          <div className="rounded-lg bg-rose-500/15 border border-rose-400/30 px-3 py-1.5 text-xs text-rose-700 dark:text-rose-100 flex items-center justify-between gap-2">
            <span>{imageError}</span>
            <button
              type="button"
              onClick={() => setImageError(null)}
              className="underline cursor-pointer"
            >
              {t.dismiss}
            </button>
          </div>
        )}

        {pendingImage && (
          <div className="inline-flex items-start gap-2 rounded-xl bg-[var(--lf-control)] border border-[var(--lf-border)] p-2">
            <img
              src={pendingImage}
              alt="Preview"
              className="h-20 w-20 rounded-lg object-cover"
            />
            <button
              type="button"
              onClick={() => setPendingImage(null)}
              className="p-1 rounded-full bg-[var(--lf-accent)] text-[var(--lf-accent-fg)] hover:opacity-85 cursor-pointer"
              aria-label={t.removeImageAria}
              title={t.removeImageAria}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2 rounded-2xl border border-[var(--lf-composer-border)] bg-[var(--lf-composer-bg)] px-2.5 py-2 focus-within:border-[var(--lf-accent)] transition shadow-xs">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={processingImage || sending}
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl text-[var(--lf-composer-fg)] hover:bg-black/10 disabled:opacity-40 transition cursor-pointer shrink-0"
            title={t.attachImageTooltip}
            aria-label={t.attachImageTooltip}
          >
            {processingImage ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImagePlus className="w-4 h-4" />
            )}
          </button>
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={t.composerPlaceholder(targetLang.nativeName)}
            className="flex-1 resize-none bg-transparent py-1.5 text-sm text-[var(--lf-composer-fg)] placeholder:text-[var(--lf-composer-placeholder)] focus:outline-none max-h-32"
          />
          <button
            type="button"
            disabled={(!draft.trim() && !pendingImage) || sending || processingImage}
            onClick={handleSend}
            className="p-2 rounded-xl bg-[var(--lf-composer-btn-bg)] hover:bg-[var(--lf-composer-btn-hover)] disabled:opacity-35 text-[var(--lf-composer-btn-fg)] transition cursor-pointer shrink-0"
            aria-label={t.sendMessageAria}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Image Lightbox */}
      <dialog
        ref={lightboxDialogRef}
        onClose={() => setLightboxSrc(null)}
        onClick={(e) => {
          if (e.target === lightboxDialogRef.current) setLightboxSrc(null);
        }}
        className="m-auto max-w-[92vw] max-h-[90vh] bg-transparent p-0 border-0 outline-none"
      >
        {lightboxSrc && (
          <div className="relative">
            <img
              src={lightboxSrc}
              alt="Full size"
              className="max-w-[90vw] max-h-[85vh] rounded-2xl shadow-2xl object-contain"
            />
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/65 hover:bg-black/85 text-white cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </dialog>

      {/* Group Members & Email Invite Dialog */}
      {room.type === 'group' && (
        <dialog
          ref={inviteDialogRef}
          onClose={() => setInviteOpen(false)}
          onClick={(e) => {
            if (e.target === inviteDialogRef.current) setInviteOpen(false);
          }}
          className="m-auto w-full max-w-md rounded-2xl border border-[var(--lf-modal-border)] bg-[var(--lf-modal-bg)] p-0 text-[var(--lf-modal-fg)] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--lf-modal-border)] px-5 py-4">
            <div className="flex items-center gap-2 font-semibold text-[var(--lf-modal-fg)]">
              <UserPlus className="w-4 h-4 text-[var(--lf-modal-muted)]" />
              {t.groupMembersTitle(room.memberIds.length)}
            </div>
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-lg p-1 text-[var(--lf-modal-muted)] hover:bg-[var(--lf-modal-pill-bg)] hover:text-[var(--lf-modal-fg)] cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <label className="block text-xs font-medium text-[var(--lf-modal-fg)]">
                {t.inviteByEmailLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="flex-1 rounded-lg bg-[var(--lf-modal-input-bg)] border border-[var(--lf-modal-border)] px-3 py-2 text-sm text-[var(--lf-modal-fg)] placeholder:text-[var(--lf-modal-muted)] focus:outline-none focus:border-[var(--lf-modal-primary-bg)]"
                />
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-4 py-2 rounded-lg bg-[var(--lf-modal-primary-bg)] hover:bg-[var(--lf-modal-primary-hover)] disabled:opacity-50 text-sm font-medium text-[var(--lf-modal-primary-fg)] cursor-pointer shrink-0"
                >
                  {inviting ? t.addingBtn : t.inviteBtn}
                </button>
              </div>
              {inviteFeedback && (
                <div
                  className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${
                    inviteFeedback.ok
                      ? 'bg-[var(--lf-modal-success-bg)] border border-[var(--lf-modal-success-border)] text-[var(--lf-modal-fg)]'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  {inviteFeedback.ok && (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[var(--lf-modal-fg)]" />
                  )}
                  <span>{inviteFeedback.message}</span>
                </div>
              )}
            </form>

            <div>
              <div className="text-xs font-medium text-[var(--lf-modal-muted)] mb-2">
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
                      className="flex items-center justify-between gap-2 rounded-lg bg-[var(--lf-modal-card)] border border-[var(--lf-modal-border)]/60 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="font-medium text-[var(--lf-modal-fg)] truncate">
                          {name}
                          {isMe ? t.meSuffix : ''}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                            isOwner
                              ? 'bg-[var(--lf-modal-success-bg)] text-[var(--lf-modal-fg)]'
                              : 'bg-[var(--lf-modal-pill-bg)] text-[var(--lf-modal-muted)]'
                          }`}
                        >
                          {isOwner ? t.ownerRole : t.memberRole}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCurrentUserOwner && !isMe && !isOwner && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handlePromote(uid, name)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--lf-modal-pill-bg)] hover:opacity-80 text-[var(--lf-modal-fg)] text-[11px] font-medium transition cursor-pointer disabled:opacity-50"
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

                        {isCurrentUserOwner && isMe && isOwner && (
                          <button
                            type="button"
                            disabled={!canStepDown || isBusy}
                            onClick={handleStepDown}
                            className="px-2 py-1 rounded-md bg-[var(--lf-modal-pill-bg)] hover:opacity-80 text-[var(--lf-modal-fg)] text-[11px] font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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

            {pendingInvites.length > 0 && (
              <div>
                <div className="text-xs font-medium text-[var(--lf-modal-muted)] mb-2">
                  {t.pendingInvitesHeading} ({pendingInvites.length})
                </div>
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {pendingInvites.map((invite) => (
                    <div
                      key={invite.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--lf-modal-card)] border border-[var(--lf-modal-border)]/70 px-3 py-2 text-xs"
                    >
                      <span className="font-mono text-[11px] text-[var(--lf-modal-fg)] truncate">
                        {invite.email}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={buildMailtoHref(invite.email, invite.groupName)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--lf-modal-primary-bg)] hover:bg-[var(--lf-modal-primary-hover)] text-[var(--lf-modal-primary-fg)] text-[11px] font-medium transition"
                        >
                          <Mail className="w-3 h-3" />
                          <span>{t.sendInviteEmailBtn}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyInviteLink(invite)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--lf-modal-pill-bg)] hover:opacity-80 text-[var(--lf-modal-fg)] text-[11px] font-medium transition cursor-pointer"
                        >
                          {copiedInviteId === invite.id ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>
                            {copiedInviteId === invite.id
                              ? t.copiedLinkBtn
                              : t.copyInviteLinkBtn}
                          </span>
                        </button>
                        {(isCurrentUserOwner ||
                          invite.invitedByUid === currentUser.uid) && (
                          <button
                            type="button"
                            onClick={() => onCancelPendingInvite(invite.id)}
                            className="px-2 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-medium transition cursor-pointer"
                          >
                            {t.cancelInviteBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isCurrentUserOwner && (
              <div className="pt-4 border-t border-[var(--lf-modal-border)]/70">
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
