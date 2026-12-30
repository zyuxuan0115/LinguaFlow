import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ChatRoom, UserProfile } from '@linguaflow/core';
import { Hash, MessageSquarePlus, UserPlus, X } from 'lucide-react';
import type { ChatBackend } from '../lib/backend';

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
  const [tab, setTab] = useState<'group' | 'join' | 'dm'>('group');
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        room = await backend.createGroupRoom(currentUser, groupName);
        setGroupName('');
      } else if (tab === 'join') {
        room = await backend.joinGroupByCode(currentUser, inviteCode);
        setInviteCode('');
      } else {
        room = await backend.createDirectMessage(currentUser, targetEmail);
        setTargetEmail('');
      }
      onRoomReady(room);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败');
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
      className="m-auto w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div className="font-semibold text-white">新建会话 / 加入群聊</div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label="关闭"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-950 p-1 mb-5 border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => {
              setTab('group');
              setError(null);
            }}
            className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'group'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            创建群聊
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('join');
              setError(null);
            }}
            className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'join'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            邀请码入群
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('dm');
              setError(null);
            }}
            className={`py-2 rounded-md font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'dm'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            双人私聊
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'group' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                群聊名称
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="例如：Tokyo Trip / Product Sync"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">
                创建后会自动生成 6 位邀请码，分享给朋友即可跨语言畅聊。
              </p>
            </div>
          )}

          {tab === 'join' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                6 位群邀请码
              </label>
              <input
                type="text"
                required
                maxLength={16}
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="例如：DEMO26"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-mono uppercase tracking-widest text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {tab === 'dm' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                对方注册邮箱
              </label>
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="friend@example.com"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white cursor-pointer"
            >
              {loading ? '处理中...' : '确定'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
