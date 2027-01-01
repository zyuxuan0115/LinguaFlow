import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_GEMINI_MODEL,
  PRESET_GEMINI_MODELS,
  SUPPORTED_LANGUAGES,
  listAvailableGeminiModels,
  resolveSupportedLanguage,
  testGeminiConnection,
  type ByokSettings,
  type GeminiModelInfo,
  type TokenUsage,
} from '@linguaflow/core';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { getUiStrings } from '../lib/i18n';
import { clearTranslationCache, resetTokenUsage } from '../lib/storage';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  preferredLanguage: string;
  onChangePreferredLanguage: (lang: string) => Promise<void>;
  settings: ByokSettings;
  onSaveSettings: (next: ByokSettings) => Promise<void>;
  tokenUsage: TokenUsage;
  onResetTokenUsage: (usage: TokenUsage) => void;
}

export function SettingsModal({
  open,
  onClose,
  preferredLanguage,
  onChangePreferredLanguage,
  settings,
  onSaveSettings,
  tokenUsage,
  onResetTokenUsage,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [autoTranslate, setAutoTranslate] = useState(settings.autoTranslate);
  const [language, setLanguage] = useState(() =>
    resolveSupportedLanguage(preferredLanguage),
  );
  const [showKey, setShowKey] = useState(false);

  const [models, setModels] = useState<GeminiModelInfo[]>(PRESET_GEMINI_MODELS);
  const [loadingModels, setLoadingModels] = useState(false);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const t = getUiStrings(language);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setApiKey(settings.apiKey);
      setModel(settings.model);
      setAutoTranslate(settings.autoTranslate);
      setLanguage(resolveSupportedLanguage(preferredLanguage));
      setTestResult(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, settings, preferredLanguage]);

  const handleRefreshModels = async () => {
    if (!apiKey.trim()) {
      setTestResult({ ok: false, message: t.enterKeyFirst });
      return;
    }
    setLoadingModels(true);
    setTestResult(null);
    try {
      const list = await listAvailableGeminiModels(apiKey);
      setModels(list);
      setTestResult({
        ok: true,
        message: t.fetchedModelsSuccess(list.length),
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : t.fetchModelsFailed,
      });
    } finally {
      setLoadingModels(false);
    }
  };

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setTestResult({ ok: false, message: t.enterKeyFirst });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testGeminiConnection(apiKey, model);
      setTestResult({
        ok: res.ok,
        message: t.testSuccess(res.latencyMs, res.sample),
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : t.testFailed,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setTestResult(null);
    try {
      await onSaveSettings({
        apiKey: apiKey.trim(),
        model: model.trim() || DEFAULT_GEMINI_MODEL,
        autoTranslate,
      });
      if (language !== preferredLanguage) {
        await onChangePreferredLanguage(language);
      }
      onClose();
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : t.saveSettingsFailed,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClearCache = async () => {
    await clearTranslationCache();
    onResetTokenUsage(resetTokenUsage());
    setTestResult({ ok: true, message: t.cacheClearedMsg });
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-lg rounded-2xl border border-[var(--lf-modal-border)] bg-[var(--lf-modal-bg)] p-0 text-[var(--lf-modal-fg)] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[var(--lf-modal-border)] px-6 py-4">
        <div className="flex items-center gap-2 font-semibold text-[var(--lf-modal-fg)]">
          <KeyRound className="w-4 h-4 text-[var(--lf-modal-muted)]" />
          {t.settingsTitle}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-[var(--lf-modal-muted)] hover:bg-[var(--lf-modal-pill-bg)] hover:text-[var(--lf-modal-fg)] cursor-pointer"
          aria-label={t.close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
        {/* Preferred Language */}
        <div>
          <label className="block text-xs font-medium text-[#433E49] mb-1.5">
            {t.settingsLangLabel}
          </label>
          <select
            value={language}
            onChange={(e) =>
              setLanguage(resolveSupportedLanguage(e.target.value))
            }
            className="w-full rounded-lg bg-white border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] focus:outline-none focus:border-[#433E49]"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} ({lang.name})
              </option>
            ))}
          </select>
        </div>

        {/* BYOK API Key */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-[#433E49]">
              {t.settingsApiKeyLabel}
            </label>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#6B5D6B] hover:text-[#433E49] underline"
            >
              {t.getFreeKeyLink}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              autoComplete="off"
              className="w-full rounded-lg bg-white border border-[#928490]/35 pl-3 pr-10 py-2 text-sm font-mono text-[#433E49] placeholder:text-[#928490] focus:outline-none focus:border-[#433E49]"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute right-2.5 top-2 text-[#928490] hover:text-[#433E49] cursor-pointer"
              aria-label={showKey ? t.hideKeyAria : t.showKeyAria}
            >
              {showKey ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-[#7C707D]">
            {t.settingsApiKeyHint}
          </p>
        </div>

        {/* Model Selector */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-[#433E49]">
              {t.settingsModelLabel}
            </label>
            <button
              type="button"
              disabled={loadingModels}
              onClick={handleRefreshModels}
              className="inline-flex items-center gap-1 text-xs text-[#6B5D6B] hover:text-[#433E49] disabled:opacity-50 cursor-pointer underline"
            >
              <RefreshCw
                className={`w-3 h-3 ${loadingModels ? 'animate-spin' : ''}`}
              />
              {t.refreshModelsBtn}
            </button>
          </div>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full rounded-lg bg-white border border-[#928490]/35 px-3 py-2 text-sm text-[#433E49] focus:outline-none focus:border-[#433E49]"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName} ({m.id})
              </option>
            ))}
          </select>
        </div>

        {/* Auto-translate toggle */}
        <label className="flex items-center justify-between rounded-xl border border-[#DBC1AD]/70 bg-white px-4 py-3 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#433E49]">
              {t.autoTranslateTitle}
            </div>
            <div className="text-xs text-[#7C707D]">{t.autoTranslateDesc}</div>
          </div>
          <input
            type="checkbox"
            checked={autoTranslate}
            onChange={(e) => setAutoTranslate(e.target.checked)}
            className="h-4 w-4 accent-[#433E49]"
          />
        </label>

        {/* Test connection */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={testing}
            onClick={handleTest}
            className="px-3.5 py-2 rounded-lg bg-[var(--lf-modal-success-bg)] hover:opacity-85 border border-[var(--lf-modal-success-border)] text-xs font-medium text-[var(--lf-modal-fg)] transition cursor-pointer disabled:opacity-50"
          >
            {testing ? t.testingBtn : t.testConnectionBtn}
          </button>
          <button
            type="button"
            onClick={handleClearCache}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[var(--lf-modal-pill-bg)] border border-[var(--lf-modal-border)] text-xs text-[var(--lf-modal-muted)] hover:text-[var(--lf-modal-fg)] transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.clearCacheBtn}
          </button>
        </div>

        {testResult && (
          <div
            className={`rounded-lg px-3 py-2 text-xs flex items-start gap-2 ${
              testResult.ok
                ? 'bg-[var(--lf-modal-success-bg)] border border-[var(--lf-modal-success-border)] text-[var(--lf-modal-fg)]'
                : 'bg-rose-50 border border-rose-200 text-rose-700'
            }`}
          >
            {testResult.ok && (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[var(--lf-modal-fg)]" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}

        {/* Token stats */}
        <div className="rounded-xl border border-[var(--lf-modal-border)] bg-white p-3.5 flex items-center justify-between text-xs">
          <span className="text-[var(--lf-modal-muted)]">{t.tokenUsageLabel}</span>
          <span className="font-mono text-[var(--lf-modal-fg)]">
            {tokenUsage.totalTokens.toLocaleString()} tokens
            <span className="text-[var(--lf-modal-muted)] ml-1.5">
              (in {tokenUsage.promptTokens.toLocaleString()} / out{' '}
              {tokenUsage.outputTokens.toLocaleString()})
            </span>
          </span>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-[var(--lf-modal-border)] px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm text-[var(--lf-modal-muted)] hover:bg-[var(--lf-modal-pill-bg)] hover:text-[var(--lf-modal-fg)] cursor-pointer"
        >
          {t.cancel}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-4 py-2 rounded-lg bg-[var(--lf-modal-primary-bg)] hover:bg-[var(--lf-modal-primary-hover)] disabled:opacity-50 text-sm font-medium text-[var(--lf-modal-primary-fg)] cursor-pointer"
        >
          {saving ? t.saving : t.saveSettingsBtn}
        </button>
      </div>
    </dialog>
  );
}
