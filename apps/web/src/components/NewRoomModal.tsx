import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ChatRoom, UserProfile } from '@linguaflow/core';
import { Hash, MessageSquarePlus, X } from 'lucide-react';
import type { ChatBackend } from '../lib/backend';
import { getUiStrings } from '../lib/i18n';

interface NewRoomModalProps {
  open: boolean;
  onClose: () => void;
  backend: ChatBackend;
  currentUser: UserProfile;
  onRoomReady: (room: ChatRoom) => void;
}

export function NewRoomModal({
  open,
  onClose,
  backend,
  currentUser,
  onRoomReady,
}: NewRoomModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<'group' | 'dm'>('group');
  const [groupName, setGroupName] = useState('');
  const [memberEmailsText, setMemberEmailsText] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = getUiStrings(currentUser.preferredLanguage);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setError(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let room: ChatRoom;
      if (tab === 'group') {
        const emails = memberEmailsText
          .split(/[\s,;，；]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        room = await backend.createGroupRoom(currentUser, groupName, emails);
        setGroupName('');
        setMemberEmailsText('');
      } else {
        room = await backend.createDirectMessage(currentUser, targetEmail);
        setTargetEmail('');
      }
      onRoomReady(room);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-md rounded-2xl border border-[#DBC1AD] bg-[#FAF4F5] p-0 text-[#433E49] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[#DBC1AD]/60 px-5 py-4">
        <div className="font-semibold text-[#433E49]">{t.newRoomTitle}</div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-[#7C707D] hover:bg-[#DBC1AD]/35 hover:text-[#433E49] cursor-pointer"
          aria-label={t.close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3E8EB] p-1 mb-5 border border-[#DBC1AD]/60 text-xs">
          <button
            type="button"
            onClick={() => {
              setTab('group');
              setError(null);
            }}
            className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'group'
                ? 'bg-[#433E49] text-[#F3E8EB] shadow-xs'
                : 'text-[#7C707D] hover:text-[#433E49]'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            {t.createGroupTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('dm');
              setError(null);
            }}
            className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'dm'
                ? 'bg-[#433E49] text-[#F3E8EB] shadow-xs'
                : 'text-[#7C707D] hover:text-[#433E49]'
            }`}
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            {t.directMessageTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'group' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-[#433E49] mb-1.5">
                  {t.groupNameLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder={t.groupNamePlaceholder}
                  className="w-full rounded-lg bg-white border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#433E49] mb-1.5">
                  {t.initialMembersLabel}
                </label>
                <textarea
                  rows={3}
                  value={memberEmailsText}
                  onChange={(e) => setMemberEmailsText(e.target.value)}
                  placeholder="friend1@example.com, friend2@example.com"
                  className="w-full rounded-lg bg-white border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49] resize-none"
                />
                <p className="mt-1.5 text-[11px] text-[#7C707D]">
                  {t.initialMembersHint}
                </p>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-medium text-[#433E49] mb-1.5">
                {t.targetEmailLabel}
              </label>
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="friend@example.com"
                className="w-full rounded-lg bg-white border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-[#7C707D] hover:bg-[#DBC1AD]/30 hover:text-[#433E49] cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-[#433E49] hover:bg-[#322E37] disabled:opacity-50 text-sm font-medium text-[#F3E8EB] cursor-pointer"
            >
              {loading ? t.processing : t.confirm}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
