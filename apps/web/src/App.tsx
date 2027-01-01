import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_GEMINI_MODEL,
  getLanguageOption,
  type ByokSettings,
  type ChatMessage,
  type ChatRoom,
  type TokenUsage,
  type UserProfile,
} from '@linguaflow/core';
import {
  Hash,
  KeyRound,
  Languages,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ChatView, getRoomTitle } from './components/ChatView';
import { NewRoomModal } from './components/NewRoomModal';
import { SettingsModal } from './components/SettingsModal';
import { isFirebaseConfigured, type BackendMode } from './lib/backend';
import { createDemoBackend } from './lib/demoBackend';
import { createFirebaseBackend } from './lib/firebaseBackend';
import { loadTokenUsage } from './lib/storage';

export function App() {
  const firebaseReady = isFirebaseConfigured();
  const [mode, setMode] = useState<BackendMode>(
    firebaseReady ? 'firebase' : 'demo',
  );

  const backend = useMemo(
    () => (mode === 'firebase' ? createFirebaseBackend() : createDemoBackend()),
    [mode],
  );

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);

  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [settings, setSettings] = useState<ByokSettings>({
    apiKey: '',
    model: DEFAULT_GEMINI_MODEL,
    autoTranslate: true,
  });
  const [tokenUsage, setTokenUsage] = useState<TokenUsage>(() =>
    loadTokenUsage(),
  );

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newRoomOpen, setNewRoomOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px)').matches
      : true,
  );

  const handleSelectRoom = useCallback((roomId: string) => {
    setActiveRoomId(roomId);
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(min-width: 768px)').matches
    ) {
      setSidebarOpen(false);
    }
  }, []);

  // Auth subscription
  useEffect(() => {
    setAuthLoaded(false);
    const unsub = backend.subscribeAuth((profile) => {
      setUser(profile);
      setAuthLoaded(true);
    });
    return unsub;
  }, [backend]);

  // Per-user BYOK settings subscription (synced across devices, isolated per user)
  useEffect(() => {
    if (!user) {
      setSettings({
        apiKey: '',
        model: DEFAULT_GEMINI_MODEL,
        autoTranslate: true,
      });
      return;
    }
    return backend.subscribeByokSettings(user.uid, setSettings);
  }, [backend, user?.uid]);

  // Rooms subscription
  useEffect(() => {
    if (!user) {
      setRooms([]);
      setActiveRoomId(null);
      return;
    }
    return backend.subscribeRooms(user.uid, (nextRooms) => {
      setRooms(nextRooms);
      setActiveRoomId((prev) => {
        if (prev && nextRooms.some((r) => r.id === prev)) return prev;
        return nextRooms[0]?.id ?? null;
      });
    });
  }, [backend, user?.uid]);

  // Messages subscription
  useEffect(() => {
    if (!activeRoomId) {
      setMessages([]);
      return;
    }
    return backend.subscribeMessages(activeRoomId, setMessages);
  }, [backend, activeRoomId]);

  const handleSaveSettings = useCallback(
    async (next: ByokSettings) => {
      if (!user) return;
      await backend.saveByokSettings(user.uid, next);
      setSettings(next);
    },
    [backend, user],
  );

  const handleChangePreferredLanguage = useCallback(
    async (lang: string) => {
      if (!user) return;
      await backend.updatePreferredLanguage(user.uid, lang);
      setUser((prev) => (prev ? { ...prev, preferredLanguage: lang } : prev));
    },
    [backend, user],
  );

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? null;

  if (!authLoaded) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm">
        加载中...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        backend={backend}
        firebaseReady={firebaseReady}
        mode={mode}
        onSwitchMode={setMode}
        onAuthenticated={setUser}
      />
    );
  }

  const userLang = getLanguageOption(user.preferredLanguage);
  const hasApiKey = Boolean(settings.apiKey.trim());

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-slate-950 text-slate-100 flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/65 backdrop-blur-[2px] md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar (mobile slide-over drawer, desktop collapsible rail) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-800/80 bg-slate-900/95 md:bg-slate-900/60 backdrop-blur-md md:backdrop-blur-none flex flex-col shrink-0 transition-all duration-200 ease-out md:static md:z-auto ${
          sidebarOpen
            ? 'translate-x-0 md:w-72 md:opacity-100'
            : '-translate-x-full md:translate-x-0 md:w-0 md:border-r-0 md:opacity-0 md:overflow-hidden md:pointer-events-none'
        }`}
      >
        {/* Brand + New Room + Collapse */}
        <div className="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 font-bold text-white tracking-tight">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>LinguaFlow</span>
            {mode === 'demo' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium">
                DEMO
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setNewRoomOpen(true)}
              className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition cursor-pointer shrink-0"
              title="新建群聊 / 私聊"
              aria-label="新建群聊或私聊"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              title="收起侧边栏"
              aria-label="收起侧边栏"
            >
              <PanelLeftClose className="w-4 h-4 hidden md:block" />
              <X className="w-4 h-4 md:hidden" />
            </button>
          </div>
        </div>

        {/* Room List */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {rooms.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-slate-500">
              暂无会话，点击右上角 <strong>+</strong> 发起私聊或创建群聊。
            </div>
          ) : (
            rooms.map((room) => {
              const selected = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => handleSelectRoom(room.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition cursor-pointer ${
                    selected
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                      : 'hover:bg-slate-800/70 border border-transparent text-slate-300'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-indigo-500/30 text-indigo-200'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {room.type === 'group' ? (
                      <Hash className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">
                      {getRoomTitle(room, user.uid)}
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      {room.lastMessage
                        ? `${room.lastMessage.senderName}: ${room.lastMessage.text}`
                        : '暂无消息'}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* User Footer + BYOK Status */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-900/90 space-y-2">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={`w-full px-3 py-2 rounded-xl border text-xs flex items-center justify-between transition cursor-pointer ${
              hasApiKey
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              {hasApiKey ? settings.model : '点击配置 Gemini Key'}
            </span>
            <span className="text-[11px] opacity-80 shrink-0 ml-2">
              {userLang.nativeName}
            </span>
          </button>

          <div className="flex items-center justify-between px-1 pt-1">
            <div className="min-w-0">
              <div className="text-xs font-medium text-white truncate">
                {user.displayName}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {user.email}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                title="语言与 Gemini 设置"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => backend.signOut()}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-rose-300 cursor-pointer"
                title="退出登录"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      {activeRoom ? (
        <ChatView
          room={activeRoom}
          messages={messages}
          currentUser={user}
          settings={settings}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          onSendMessage={(text) =>
            backend.sendMessage({ roomId: activeRoom.id, sender: user, text })
          }
          onInviteMemberByEmail={async (email) => {
            await backend.addMemberToGroupByEmail(activeRoom.id, email);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onTokenUsageUpdate={setTokenUsage}
        />
      ) : (
        <div className="flex-1 flex flex-col min-w-0 h-full">
          <header className="h-16 px-4 border-b border-slate-800/80 bg-slate-900/50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                  title="展开侧边栏"
                  aria-label="展开侧边栏"
                >
                  <PanelLeftOpen className="w-4 h-4" />
                </button>
              )}
              <span className="font-semibold text-white">LinguaFlow</span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              title="语言与 Gemini 设置"
              aria-label="打开设置"
            >
              <Settings className="w-4 h-4" />
            </button>
          </header>
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
            <Languages className="w-12 h-12 text-indigo-400/60 mb-4" />
            <h3 className="text-lg font-semibold text-white mb-1">
              选择一个会话或新建群聊
            </h3>
            <p className="text-sm text-slate-400 max-w-md mb-5">
              在 LinguaFlow 中，大家各自用母语发送消息，你的设备会用你自己的 Gemini API
              Key 将所有消息实时翻译为 <strong>{userLang.nativeName}</strong>。
            </p>
            <button
              type="button"
              onClick={() => setNewRoomOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
            >
              创建群聊 / 发起私聊
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferredLanguage={user.preferredLanguage}
        onChangePreferredLanguage={handleChangePreferredLanguage}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        tokenUsage={tokenUsage}
        onResetTokenUsage={setTokenUsage}
      />

      <NewRoomModal
        open={newRoomOpen}
        onClose={() => setNewRoomOpen(false)}
        backend={backend}
        currentUser={user}
        onRoomReady={(room) => handleSelectRoom(room.id)}
      />
    </div>
  );
}
export default App;
