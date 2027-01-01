import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_GEMINI_MODEL,
  getLanguageOption,
  resolveSupportedLanguage,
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
import { detectBrowserLanguage, getUiStrings } from './lib/i18n';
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

  const activeLangCode = user
    ? resolveSupportedLanguage(user.preferredLanguage)
    : detectBrowserLanguage();
  const t = getUiStrings(activeLangCode);

  useEffect(() => {
    document.documentElement.lang = activeLangCode;
  }, [activeLangCode]);

  if (!authLoaded) {
    return (
      <div className="min-h-screen bg-[#F3E8EB] text-[#6D626E] flex items-center justify-center text-sm">
        {t.loading}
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

  const userLang = getLanguageOption(activeLangCode);
  const hasApiKey = Boolean(settings.apiKey.trim());

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#F3E8EB] text-[#433E49] flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-[#433E49]/35 backdrop-blur-[2px] md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar (mobile slide-over drawer, desktop collapsible rail) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-[#DBC1AD]/60 bg-[#FAF4F5] md:bg-[#F9F2F4] flex flex-col shrink-0 transition-all duration-200 ease-out md:static md:z-auto shadow-xl md:shadow-none ${
          sidebarOpen
            ? 'translate-x-0 md:w-72 md:opacity-100'
            : '-translate-x-full md:translate-x-0 md:w-0 md:border-r-0 md:opacity-0 md:overflow-hidden md:pointer-events-none'
        }`}
      >
        {/* Brand + New Room + Collapse */}
        <div className="h-16 px-4 border-b border-[#DBC1AD]/55 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 font-bold text-[#433E49] tracking-tight">
            <img
              src="./apple-touch-icon.png"
              alt="LinguaFlow"
              className="w-7 h-7 rounded-lg shadow-xs object-cover shrink-0"
            />
            <span>LinguaFlow</span>
            {mode === 'demo' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#DBC1AD]/60 text-[#433E49] font-semibold">
                DEMO
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setNewRoomOpen(true)}
              className="w-8 h-8 rounded-lg bg-[#433E49] hover:bg-[#322E37] text-[#F3E8EB] flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs"
              title={t.newChatTooltip}
              aria-label={t.newChatTooltip}
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="w-8 h-8 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/45 border border-[#928490]/30 text-[#433E49] flex items-center justify-center transition cursor-pointer shrink-0"
              title={t.collapseSidebar}
              aria-label={t.collapseSidebar}
            >
              <PanelLeftClose className="w-4 h-4 hidden md:block" />
              <X className="w-4 h-4 md:hidden" />
            </button>
          </div>
        </div>

        {/* Room List */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {rooms.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-[#928490]">
              {t.noRoomsYet}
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
                      ? 'bg-[#DBC1AD]/45 border border-[#928490]/30 text-[#433E49] shadow-xs'
                      : 'hover:bg-[#DBC1AD]/20 border border-transparent text-[#433E49]/85'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-[#433E49] text-[#F3E8EB]'
                        : 'bg-[#F3E8EB] text-[#928490]'
                    }`}
                  >
                    {room.type === 'group' ? (
                      <Hash className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">
                      {getRoomTitle(room, user.uid, activeLangCode)}
                    </div>
                    <div className="text-xs text-[#7C707D] truncate mt-0.5">
                      {room.lastMessage
                        ? `${room.lastMessage.senderName}: ${room.lastMessage.text}`
                        : t.noMessagesPreview}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* User Footer + BYOK Status */}
        <div className="p-3 border-t border-[#DBC1AD]/55 bg-[#F6ECEE] space-y-2">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={`w-full px-3 py-2 rounded-xl border text-xs flex items-center justify-between transition cursor-pointer ${
              hasApiKey
                ? 'border-[#928490]/30 bg-white/85 text-[#433E49] hover:bg-white'
                : 'border-[#DBC1AD] bg-[#DBC1AD]/45 text-[#433E49] hover:bg-[#DBC1AD]/65'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <KeyRound className="w-3.5 h-3.5 shrink-0 text-[#928490]" />
              {hasApiKey ? settings.model : t.configureKeyBtn}
            </span>
            <span className="text-[11px] text-[#7C707D] font-medium shrink-0 ml-2">
              {userLang.nativeName}
            </span>
          </button>

          <div className="flex items-center justify-between px-1 pt-1">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#433E49] truncate">
                {user.displayName}
              </div>
              <div className="text-[11px] text-[#7C707D] truncate">
                {user.email}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="p-1.5 rounded-lg text-[#7C707D] hover:bg-[#DBC1AD]/35 hover:text-[#433E49] cursor-pointer transition"
                title={t.settingsTooltip}
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => backend.signOut()}
                className="p-1.5 rounded-lg text-[#7C707D] hover:bg-rose-100 hover:text-rose-700 cursor-pointer transition"
                title={t.signOutTooltip}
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
          <header className="h-16 px-4 border-b border-[#DBC1AD]/55 bg-[#FAF4F5]/90 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="w-8 h-8 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/45 border border-[#928490]/30 text-[#433E49] flex items-center justify-center transition cursor-pointer shrink-0"
                  title={t.expandSidebar}
                  aria-label={t.expandSidebar}
                >
                  <PanelLeftOpen className="w-4 h-4" />
                </button>
              )}
              <span className="font-semibold text-[#433E49]">LinguaFlow</span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="w-8 h-8 rounded-lg text-[#7C707D] hover:bg-[#DBC1AD]/35 hover:text-[#433E49] flex items-center justify-center transition cursor-pointer"
              title={t.settingsTooltip}
              aria-label={t.settingsTooltip}
            >
              <Settings className="w-4 h-4" />
            </button>
          </header>
          <div className="flex-1 flex flex-col items-center justify-center text-[#7C707D] p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#DBC1AD]/35 border border-[#DBC1AD]/70 flex items-center justify-center mb-4">
              <Languages className="w-8 h-8 text-[#433E49]" />
            </div>
            <h3 className="text-lg font-semibold text-[#433E49] mb-1">
              {t.emptyStateTitle}
            </h3>
            <p className="text-sm text-[#7C707D] max-w-md mb-5">
              {t.emptyStateDesc(userLang.nativeName)}
            </p>
            <button
              type="button"
              onClick={() => setNewRoomOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#433E49] hover:bg-[#322E37] text-sm font-medium text-[#F3E8EB] cursor-pointer transition shadow-xs"
            >
              {t.emptyStateCta}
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
