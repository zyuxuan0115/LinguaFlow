import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_GEMINI_MODEL,
  PRESET_GEMINI_MODELS,
  SUPPORTED_LANGUAGES,
  listAvailableGeminiModels,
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
  const [language, setLanguage] = useState(preferredLanguage);
  const [showKey, setShowKey] = useState(false);

  const [models, setModels] = useState<GeminiModelInfo[]>(PRESET_GEMINI_MODELS);
  const [loadingModels, setLoadingModels] = useState(false);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setApiKey(settings.apiKey);
      setModel(settings.model);
      setAutoTranslate(settings.autoTranslate);
      setLanguage(preferredLanguage);
      setTestResult(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, settings, preferredLanguage]);

  const handleRefreshModels = async () => {
    if (!apiKey.trim()) {
      setTestResult({ ok: false, message: '请先填入你的 Gemini API Key' });
      return;
    }
    setLoadingModels(true);
    setTestResult(null);
    try {
      const list = await listAvailableGeminiModels(apiKey);
      setModels(list);
      setTestResult({
        ok: true,
        message: `已拉取 ${list.length} 个可用 Gemini 模型`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : '拉取模型失败',
      });
    } finally {
      setLoadingModels(false);
    }
  };

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setTestResult({ ok: false, message: '请先填入 Gemini API Key' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testGeminiConnection(apiKey, model);
      setTestResult({
        ok: res.ok,
        message: `连接成功 (${res.latencyMs}ms) · 示例译文: "${res.sample}"`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : '连接失败',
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
        message: err instanceof Error ? err.message : '保存设置失败',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClearCache = async () => {
    await clearTranslationCache();
    onResetTokenUsage(resetTokenUsage());
    setTestResult({ ok: true, message: '已清空本地译文缓存与 Token 计数' });
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <div className="flex items-center gap-2 font-semibold text-white">
          <KeyRound className="w-4 h-4 text-indigo-400" />
          翻译语言与 Gemini BYOK 设置
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label="关闭设置"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
        {/* Preferred Language */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            我的聊天接收语言（所有非该语言的消息都将翻译为此语言）
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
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
            <label className="text-xs font-medium text-slate-300">
              你的 Gemini API Key（绑定当前账号，跨设备同步）
            </label>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
            >
              免费获取 Key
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
              className="w-full rounded-lg bg-slate-950 border border-slate-700 pl-3 pr-10 py-2 text-sm font-mono text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-200 cursor-pointer"
              aria-label={showKey ? '隐藏 Key' : '显示 Key'}
            >
              {showKey ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            保存在你当前账号的私有加密配置中（仅你本人可读、其他用户无法访问），换设备登录无需重复填写；不同账号也可填写同一个 Key。
          </p>
        </div>

        {/* Model Selector */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-slate-300">
              翻译模型
            </label>
            <button
              type="button"
              disabled={loadingModels}
              onClick={handleRefreshModels}
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3 h-3 ${loadingModels ? 'animate-spin' : ''}`}
              />
              从我的 Key 拉取实时模型
            </button>
          </div>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName} ({m.id})
              </option>
            ))}
          </select>
        </div>

        {/* Auto-translate toggle */}
        <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-white">自动实时翻译</div>
            <div className="text-xs text-slate-400">
              收到非目标语言消息时自动调用 Gemini 翻译并写入本地缓存
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoTranslate}
            onChange={(e) => setAutoTranslate(e.target.checked)}
            className="h-4 w-4 accent-indigo-500"
          />
        </label>

        {/* Test connection */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={testing}
            onClick={handleTest}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition cursor-pointer disabled:opacity-50"
          >
            {testing ? '测试中...' : '测试 Gemini 连接'}
          </button>
          <button
            type="button"
            onClick={handleClearCache}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清空译文缓存
          </button>
        </div>

        {testResult && (
          <div
            className={`rounded-lg px-3 py-2 text-xs flex items-start gap-2 ${
              testResult.ok
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
                : 'bg-rose-500/15 border border-rose-500/30 text-rose-200'
            }`}
          >
            {testResult.ok && (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}

        {/* Token stats */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center justify-between text-xs">
          <span className="text-slate-400">本设备累计消耗 Token</span>
          <span className="font-mono text-slate-200">
            {tokenUsage.totalTokens.toLocaleString()} tokens
            <span className="text-slate-500 ml-1.5">
              (in {tokenUsage.promptTokens.toLocaleString()} / out{' '}
              {tokenUsage.outputTokens.toLocaleString()})
            </span>
          </span>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-800 px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          取消
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white cursor-pointer"
        >
          {saving ? '保存中...' : '保存设置'}
        </button>
      </div>
    </dialog>
  );
}
