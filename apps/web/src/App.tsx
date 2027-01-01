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
      <div className="min-h-screen bg-[#433E49] text-[#DBC1AD] flex items-center justify-center text-sm">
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
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#433E49] text-[#F3E8EB] flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-[#1E1B22]/65 backdrop-blur-[2px] md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar (mobile slide-over drawer, desktop collapsible rail) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-[#928490]/25 bg-[#36323B] flex flex-col shrink-0 transition-all duration-200 ease-out md:static md:z-auto shadow-2xl md:shadow-none ${
          sidebarOpen
            ? 'translate-x-0 md:w-72 md:opacity-100'
            : '-translate-x-full md:translate-x-0 md:w-0 md:border-r-0 md:opacity-0 md:overflow-hidden md:pointer-events-none'
        }`}
      >
        {/* Brand + New Room + Collapse */}
        <div className="h-16 px-4 border-b border-[#928490]/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 font-bold text-[#F3E8EB] tracking-tight">
            <img
              src="./apple-touch-icon.png"
              alt="LinguaFlow"
              className="w-7 h-7 rounded-lg shadow-xs object-cover shrink-0"
            />
            <span>LinguaFlow</span>
            {mode === 'demo' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#DBC1AD]/20 text-[#DBC1AD] font-semibold">
                DEMO
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setNewRoomOpen(true)}
              className="w-8 h-8 rounded-lg bg-[#DBC1AD] hover:bg-[#E6D0BF] text-[#433E49] flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs"
              title={t.newChatTooltip}
              aria-label={t.newChatTooltip}
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="w-8 h-8 rounded-lg bg-[#433E49] hover:bg-[#524C59] border border-[#928490]/35 text-[#F3E8EB] flex items-center justify-center transition cursor-pointer shrink-0"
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
                      ? 'bg-[#DBC1AD]/20 border border-[#DBC1AD]/45 text-[#F3E8EB]'
                      : 'hover:bg-[#433E49]/80 border border-transparent text-[#F3E8EB]/80'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-[#DBC1AD] text-[#433E49]'
                        : 'bg-[#433E49] text-[#DBC1AD]'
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
                    <div className="text-xs text-[#928490] truncate mt-0.5">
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
        <div className="p-3 border-t border-[#928490]/20 bg-[#312D36] space-y-2">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={`w-full px-3 py-2 rounded-xl border text-xs flex items-center justify-between transition cursor-pointer ${
              hasApiKey
                ? 'border-[#928490]/35 bg-[#433E49] text-[#F3E8EB] hover:bg-[#4D4754]'
                : 'border-[#DBC1AD]/60 bg-[#DBC1AD]/20 text-[#DBC1AD] hover:bg-[#DBC1AD]/30'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <KeyRound className="w-3.5 h-3.5 shrink-0 text-[#DBC1AD]" />
              {hasApiKey ? settings.model : t.configureKeyBtn}
            </span>
            <span className="text-[11px] text-[#DBC1AD] font-medium shrink-0 ml-2">
              {userLang.nativeName}
            </span>
          </button>

          <div className="flex items-center justify-between px-1 pt-1">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F3E8EB] truncate">
                {user.displayName}
              </div>
              <div className="text-[11px] text-[#928490] truncate">
                {user.email}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="p-1.5 rounded-lg text-[#928490] hover:bg-[#433E49] hover:text-[#F3E8EB] cursor-pointer transition"
                title={t.settingsTooltip}
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => backend.signOut()}
                className="p-1.5 rounded-lg text-[#928490] hover:bg-[#433E49] hover:text-rose-300 cursor-pointer transition"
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
          onRemoveGroupMember={(targetUid) =>
            backend.removeGroupMember(activeRoom.id, user.uid, targetUid)
          }
          onPromoteGroupMember={(targetUid) =>
            backend.promoteGroupMemberToOwner(activeRoom.id, user.uid, targetUid)
          }
          onDemoteSelfToMember={() =>
            backend.demoteSelfToMember(activeRoom.id, user.uid)
          }
          onDeleteGroup={() =>
            backend.deleteGroupRoom(activeRoom.id, user.uid)
          }
          onOpenSettings={() => setSettingsOpen(true)}
          onTokenUsageUpdate={setTokenUsage}
        />
      ) : (
        <div className="flex-1 flex flex-col min-w-0 h-full bg-[#433E49]">
          <header className="h-16 px-4 border-b border-[#928490]/25 bg-[#3B3640] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="w-8 h-8 rounded-lg bg-[#433E49] hover:bg-[#524C59] border border-[#928490]/35 text-[#F3E8EB] flex items-center justify-center transition cursor-pointer shrink-0"
                  title={t.expandSidebar}
                  aria-label={t.expandSidebar}
                >
                  <PanelLeftOpen className="w-4 h-4" />
                </button>
              )}
              <span className="font-semibold text-[#F3E8EB]">LinguaFlow</span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="w-8 h-8 rounded-lg text-[#DBC1AD] hover:bg-[#433E49] hover:text-[#F3E8EB] flex items-center justify-center transition cursor-pointer"
              title={t.settingsTooltip}
              aria-label={t.settingsTooltip}
            >
              <Settings className="w-4 h-4" />
            </button>
          </header>
          <div className="flex-1 flex flex-col items-center justify-center text-[#928490] p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#36323B] border border-[#928490]/30 flex items-center justify-center mb-4">
              <Languages className="w-8 h-8 text-[#DBC1AD]" />
            </div>
            <h3 className="text-lg font-semibold text-[#F3E8EB] mb-1">
              {t.emptyStateTitle}
            </h3>
            <p className="text-sm text-[#F3E8EB]/70 max-w-md mb-5">
              {t.emptyStateDesc(userLang.nativeName)}
            </p>
            <button
              type="button"
              onClick={() => setNewRoomOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#DBC1AD] hover:bg-[#E6D0BF] text-sm font-semibold text-[#433E49] cursor-pointer transition shadow-xs"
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
