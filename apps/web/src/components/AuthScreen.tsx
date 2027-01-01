import { useEffect, useState, type FormEvent } from 'react';
import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguageCode,
  type UserProfile,
} from '@linguaflow/core';
import { Globe, KeyRound, Languages, Sparkles, Users } from 'lucide-react';
import type { BackendMode, ChatBackend } from '../lib/backend';
import { detectBrowserLanguage, getUiStrings } from '../lib/i18n';

interface AuthScreenProps {
  backend: ChatBackend;
  firebaseReady: boolean;
  mode: BackendMode;
  onSwitchMode: (mode: BackendMode) => void;
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthScreen({
  backend,
  firebaseReady,
  mode,
  onSwitchMode,
}: AuthScreenProps) {
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [preferredLanguage, setPreferredLanguage] =
    useState<SupportedLanguageCode>(() => detectBrowserLanguage());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = getUiStrings(preferredLanguage);

  useEffect(() => {
    document.documentElement.lang = preferredLanguage;
  }, [preferredLanguage]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (tab === 'signup') {
        await backend.signUpWithEmail({
          email,
          password,
          displayName,
          preferredLanguage,
        });
      } else {
        await backend.signInWithEmail(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.authFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await backend.signInWithGoogle(preferredLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.googleFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      await backend.signInWithEmail(demoEmail, 'demo');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.demoFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#433E49] text-[#F3E8EB] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 items-stretch">
        {/* Left brand panel — Deeper charcoal plum */}
        <div className="rounded-2xl border border-[#928490]/25 bg-gradient-to-br from-[#342F39] via-[#3D3743] to-[#4A4351] p-7 text-[#F3E8EB] flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DBC1AD]/20 border border-[#DBC1AD]/40 text-[#DBC1AD] text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                {t.authBadge}
              </div>
              <img
                src="./apple-touch-icon.png"
                alt="LinguaFlow"
                className="w-10 h-10 rounded-xl shadow-md object-cover"
              />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
              LinguaFlow
            </h1>
            <p className="text-[#F3E8EB]/85 text-sm leading-relaxed mb-8">
              {t.authTagline}
            </p>

            <div className="space-y-4 text-sm text-[#F3E8EB]/90">
              <div className="flex items-start gap-3">
                <Languages className="w-5 h-5 text-[#DBC1AD] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">
                    {t.featureContextTitle}
                  </div>
                  <div className="text-[#F3E8EB]/70 text-xs">
                    {t.featureContextDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-[#DBC1AD] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">
                    {t.featureByokTitle}
                  </div>
                  <div className="text-[#F3E8EB]/70 text-xs">
                    {t.featureByokDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-[#DBC1AD] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">
                    {t.featureGroupTitle}
                  </div>
                  <div className="text-[#F3E8EB]/70 text-xs">
                    {t.featureGroupDesc}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#F3E8EB]/15 flex items-center justify-between text-xs text-[#F3E8EB]/70">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              {t.currentMode}
              {mode === 'firebase' ? t.modeFirebase : t.modeDemo}
            </span>
            {firebaseReady && (
              <button
                type="button"
                onClick={() =>
                  onSwitchMode(mode === 'firebase' ? 'demo' : 'firebase')
                }
                className="text-[#DBC1AD] hover:text-white underline cursor-pointer"
              >
                {t.switchTo(mode === 'firebase' ? 'Demo' : 'Firebase')}
              </button>
            )}
          </div>
        </div>

        {/* Right auth card — Light Blush Cream (#F3E8EB) card on dark charcoal canvas */}
        <div className="rounded-2xl border border-[#DBC1AD]/40 bg-[#F3E8EB] text-[#433E49] p-7 flex flex-col justify-center shadow-xl">
          {/* Quick UI Language Switcher */}
          <div className="flex justify-end mb-4">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3E8EB] border border-[#DBC1AD]/70 px-2.5 py-1">
              <Globe className="w-3.5 h-3.5 text-[#928490]" />
              <select
                value={preferredLanguage}
                onChange={(e) =>
                  setPreferredLanguage(e.target.value as SupportedLanguageCode)
                }
                aria-label={t.preferredLangSignUpLabel}
                className="bg-transparent text-xs font-medium text-[#433E49] focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className="bg-white text-[#433E49]"
                  >
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!firebaseReady && (
            <div className="mb-5 rounded-xl border border-[#DBC1AD] bg-[#DBC1AD]/25 p-3 text-xs text-[#433E49] leading-relaxed">
              {t.demoNotice}
            </div>
          )}

          {mode === 'demo' && (
            <div className="mb-5">
              <div className="text-xs font-medium text-[#7C707D] mb-2">
                {t.demoQuickAccounts}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('alice@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/50 border border-[#DBC1AD]/70 text-xs font-medium text-[#433E49] transition cursor-pointer"
                >
                  Alice (中文)
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('bob@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/50 border border-[#DBC1AD]/70 text-xs font-medium text-[#433E49] transition cursor-pointer"
                >
                  Bob (EN)
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('kenji@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/50 border border-[#DBC1AD]/70 text-xs font-medium text-[#433E49] transition cursor-pointer"
                >
                  Kenji (日本語)
                </button>
              </div>
            </div>
          )}

          <div className="flex rounded-lg bg-[#F3E8EB] p-1 mb-5 border border-[#DBC1AD]/60">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                tab === 'signin'
                  ? 'bg-[#433E49] text-[#F3E8EB] shadow-xs'
                  : 'text-[#7C707D] hover:text-[#433E49]'
              }`}
            >
              {t.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                tab === 'signup'
                  ? 'bg-[#433E49] text-[#F3E8EB] shadow-xs'
                  : 'text-[#7C707D] hover:text-[#433E49]'
              }`}
            >
              {t.signUpTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#433E49] mb-1">
                  {t.displayNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.displayNamePlaceholder}
                  className="w-full rounded-lg bg-[#FAF5F6] border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#433E49] mb-1">
                {t.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg bg-[#FAF5F6] border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#433E49] mb-1">
                {t.passwordLabel}
              </label>
              <input
                type="password"
                required={mode === 'firebase'}
                minLength={mode === 'firebase' ? 6 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === 'demo'
                    ? t.passwordPlaceholderDemo
                    : t.passwordPlaceholderMin
                }
                className="w-full rounded-lg bg-[#FAF5F6] border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
              />
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#433E49] mb-1">
                  {t.preferredLangSignUpLabel}
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) =>
                    setPreferredLanguage(
                      e.target.value as SupportedLanguageCode,
                    )
                  }
                  className="w-full rounded-lg bg-[#FAF5F6] border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] focus:outline-none focus:border-[#433E49]"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} ({lang.name})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#433E49] hover:bg-[#322E37] disabled:opacity-50 text-sm font-medium text-[#F3E8EB] transition cursor-pointer shadow-xs"
            >
              {loading
                ? t.processing
                : tab === 'signup'
                  ? t.createAccountBtn
                  : t.signInBtn}
            </button>
          </form>

          {mode === 'firebase' && (
            <>
              <div className="my-4 flex items-center gap-3 text-xs text-[#928490]">
                <div className="h-px flex-1 bg-[#DBC1AD]/60" />
                {t.or}
                <div className="h-px flex-1 bg-[#DBC1AD]/60" />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full py-2.5 rounded-lg bg-[#F3E8EB] hover:bg-[#DBC1AD]/45 border border-[#DBC1AD]/80 text-sm font-medium text-[#433E49] transition cursor-pointer"
              >
                {t.googleSignInBtn}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
