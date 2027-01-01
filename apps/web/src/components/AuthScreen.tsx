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
  const initialParams =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : null;
  const invitedEmailParam = initialParams?.get('inviteEmail')?.trim() || '';
  const invitedGroupParam = initialParams?.get('group')?.trim() || '';

  const [tab, setTab] = useState<'signin' | 'signup'>(
    invitedEmailParam ? 'signup' : 'signin',
  );
  const [email, setEmail] = useState(invitedEmailParam);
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
        if (invitedEmailParam && typeof window !== 'undefined') {
          window.history.replaceState({}, '', window.location.pathname);
        }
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
    <div className="min-h-screen bg-[var(--lf-bg)] text-[var(--lf-text)] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 items-stretch">
        {/* Left brand panel */}
        <div className="rounded-2xl border border-[var(--lf-border)] bg-gradient-to-br from-[var(--lf-brand-from)] via-[var(--lf-brand-via)] to-[var(--lf-brand-to)] p-7 text-white flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[var(--lf-brand-accent)] text-xs font-medium">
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
            <p className="text-white/85 text-sm leading-relaxed mb-8">
              {t.authTagline}
            </p>

            <div className="space-y-4 text-sm text-white/90">
              <div className="flex items-start gap-3">
                <Languages className="w-5 h-5 text-[var(--lf-brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">
                    {t.featureContextTitle}
                  </div>
                  <div className="text-white/75 text-xs">
                    {t.featureContextDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-[var(--lf-brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">
                    {t.featureByokTitle}
                  </div>
                  <div className="text-white/75 text-xs">
                    {t.featureByokDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-[var(--lf-brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">
                    {t.featureGroupTitle}
                  </div>
                  <div className="text-white/75 text-xs">
                    {t.featureGroupDesc}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-white/75">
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
                className="text-[var(--lf-brand-accent)] hover:text-white underline cursor-pointer"
              >
                {t.switchTo(mode === 'firebase' ? 'Demo' : 'Firebase')}
              </button>
            )}
          </div>
        </div>

        {/* Right auth card */}
        <div className="rounded-2xl border border-[var(--lf-modal-border)] bg-[var(--lf-modal-bg)] text-[var(--lf-modal-fg)] p-7 flex flex-col justify-center shadow-xl">
          {/* Quick UI Language Switcher */}
          <div className="flex justify-end mb-4">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--lf-modal-pill-bg)] border border-[var(--lf-modal-border)] px-2.5 py-1">
              <Globe className="w-3.5 h-3.5 text-[var(--lf-modal-muted)]" />
              <select
                value={preferredLanguage}
                onChange={(e) =>
                  setPreferredLanguage(e.target.value as SupportedLanguageCode)
                }
                aria-label={t.preferredLangSignUpLabel}
                className="bg-transparent text-xs font-medium text-[var(--lf-modal-fg)] focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className="bg-white text-[#2A242B]"
                  >
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {invitedGroupParam && (
            <div className="mb-4 rounded-xl border border-[var(--lf-modal-success-border)] bg-[var(--lf-modal-success-bg)] p-3 text-xs font-medium text-[var(--lf-modal-fg)] leading-relaxed">
              {t.invitedSignupBanner(invitedGroupParam)}
            </div>
          )}

          {!firebaseReady && (
            <div className="mb-5 rounded-xl border border-[var(--lf-modal-border)] bg-[var(--lf-modal-success-bg)] p-3 text-xs text-[var(--lf-modal-fg)] leading-relaxed">
              {t.demoNotice}
            </div>
          )}

          {mode === 'demo' && (
            <div className="mb-5">
              <div className="text-xs font-medium text-[var(--lf-modal-muted)] mb-2">
                {t.demoQuickAccounts}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('alice@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-[var(--lf-modal-pill-bg)] hover:opacity-85 border border-[var(--lf-modal-border)] text-xs font-medium text-[var(--lf-modal-fg)] transition cursor-pointer"
                >
                  Alice (中文)
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('bob@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-[var(--lf-modal-pill-bg)] hover:opacity-85 border border-[var(--lf-modal-border)] text-xs font-medium text-[var(--lf-modal-fg)] transition cursor-pointer"
                >
                  Bob (EN)
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('kenji@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-[var(--lf-modal-pill-bg)] hover:opacity-85 border border-[var(--lf-modal-border)] text-xs font-medium text-[var(--lf-modal-fg)] transition cursor-pointer"
                >
                  Kenji (日本語)
                </button>
              </div>
            </div>
          )}

          <div className="flex rounded-lg bg-[var(--lf-modal-pill-bg)] p-1 mb-5 border border-[var(--lf-modal-border)]">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                tab === 'signin'
                  ? 'bg-[var(--lf-modal-primary-bg)] text-[var(--lf-modal-primary-fg)] shadow-xs'
                  : 'text-[var(--lf-modal-muted)] hover:text-[var(--lf-modal-fg)]'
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
                  ? 'bg-[var(--lf-modal-primary-bg)] text-[var(--lf-modal-primary-fg)] shadow-xs'
                  : 'text-[var(--lf-modal-muted)] hover:text-[var(--lf-modal-fg)]'
              }`}
            >
              {t.signUpTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[var(--lf-modal-fg)] mb-1">
                  {t.displayNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.displayNamePlaceholder}
                  className="w-full rounded-lg bg-[var(--lf-modal-input-bg)] border border-[var(--lf-modal-border)] px-3 py-2 text-sm text-[var(--lf-modal-fg)] placeholder:text-[var(--lf-modal-muted)] focus:outline-none focus:border-[var(--lf-modal-primary-bg)]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--lf-modal-fg)] mb-1">
                {t.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg bg-[var(--lf-modal-input-bg)] border border-[var(--lf-modal-border)] px-3 py-2 text-sm text-[var(--lf-modal-fg)] placeholder:text-[var(--lf-modal-muted)] focus:outline-none focus:border-[var(--lf-modal-primary-bg)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--lf-modal-fg)] mb-1">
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
                className="w-full rounded-lg bg-[var(--lf-modal-input-bg)] border border-[var(--lf-modal-border)] px-3 py-2 text-sm text-[var(--lf-modal-fg)] placeholder:text-[var(--lf-modal-muted)] focus:outline-none focus:border-[var(--lf-modal-primary-bg)]"
              />
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[var(--lf-modal-fg)] mb-1">
                  {t.preferredLangSignUpLabel}
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) =>
                    setPreferredLanguage(
                      e.target.value as SupportedLanguageCode,
                    )
                  }
                  className="w-full rounded-lg bg-[var(--lf-modal-input-bg)] border border-[var(--lf-modal-border)] px-3 py-2 text-sm text-[var(--lf-modal-fg)] focus:outline-none focus:border-[var(--lf-modal-primary-bg)]"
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
              className="w-full py-2.5 rounded-lg bg-[var(--lf-modal-primary-bg)] hover:bg-[var(--lf-modal-primary-hover)] disabled:opacity-50 text-sm font-medium text-[var(--lf-modal-primary-fg)] transition cursor-pointer shadow-xs"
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
              <div className="my-4 flex items-center gap-3 text-xs text-[var(--lf-modal-muted)]">
                <div className="h-px flex-1 bg-[var(--lf-modal-border)]" />
                {t.or}
                <div className="h-px flex-1 bg-[var(--lf-modal-border)]" />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full py-2.5 rounded-lg bg-[var(--lf-modal-pill-bg)] hover:opacity-85 border border-[var(--lf-modal-border)] text-sm font-medium text-[var(--lf-modal-fg)] transition cursor-pointer"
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
