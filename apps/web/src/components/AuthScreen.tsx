import { useState, type FormEvent } from 'react';
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  type UserProfile,
} from '@linguaflow/core';
import { Globe, KeyRound, Languages, Sparkles, Users } from 'lucide-react';
import type { BackendMode, ChatBackend } from '../lib/backend';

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
  const [preferredLanguage, setPreferredLanguage] = useState(DEFAULT_LANGUAGE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      setError(err instanceof Error ? err.message : '登录失败，请检查信息');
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
      setError(err instanceof Error ? err.message : 'Google 登录失败');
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
      setError(err instanceof Error ? err.message : 'Demo 登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 items-stretch">
        {/* Left brand panel */}
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-950 p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              BYOK Gemini Helium 实时多语言聊天
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
              LinguaFlow
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed mb-8">
              每个人选择自己的聊天语言。无论是双人私聊还是多国群聊，对方的消息都会在你的设备上通过你自己的
              Gemini API Key 实时翻译成你的目标语言。
            </p>

            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <Languages className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">上下文感知翻译</div>
                  <div className="text-slate-400 text-xs">
                    支持 Gemini Helium（minimal 思考模式），兼顾低延迟与群聊语境准确度。
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">用户自带 Key（BYOK）</div>
                  <div className="text-slate-400 text-xs">
                    API Key 绑定你的个人账号私有配置（仅本人可读），换设备登录自动同步，谁看谁付自己的 Token。
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">双人私聊 & 邮箱一键拉群</div>
                  <div className="text-slate-400 text-xs">
                    基于 Firebase Auth + Cloud Firestore 实时同步，直接通过邮箱邀请好友加入群聊。
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              当前模式：{mode === 'firebase' ? 'Firebase 实时后端' : '本地多标签页 Demo'}
            </span>
            {firebaseReady && (
              <button
                type="button"
                onClick={() =>
                  onSwitchMode(mode === 'firebase' ? 'demo' : 'firebase')
                }
                className="text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
              >
                切换到 {mode === 'firebase' ? 'Demo' : 'Firebase'}
              </button>
            )}
          </div>
        </div>

        {/* Right auth card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-center">
          {!firebaseReady && (
            <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
              尚未检测到 <code className="font-mono">.env.local</code> 中的 Firebase
              配置，已自动启用<strong>本地多标签页 Demo 模式</strong>。你可以同时打开两个浏览器标签页，分别登录不同账号，填入自己的
              Gemini API Key 立即体验实时多语言群聊！
            </div>
          )}

          {mode === 'demo' && (
            <div className="mb-5">
              <div className="text-xs font-medium text-slate-400 mb-2">
                一键以预设多语言账号进入（建议开两个标签页互发测试）：
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('alice@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition cursor-pointer"
                >
                  Alice (中文)
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('bob@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition cursor-pointer"
                >
                  Bob (EN)
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo('kenji@demo.local')}
                  className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition cursor-pointer"
                >
                  Kenji (日本語)
                </button>
              </div>
            </div>
          )}

          <div className="flex rounded-lg bg-slate-950 p-1 mb-5 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                tab === 'signin'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              登录
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                tab === 'signup'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              注册新账号
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  昵称
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="例如：Yuxuan"
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                邮箱
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                密码
              </label>
              <input
                type="password"
                required={mode === 'firebase'}
                minLength={mode === 'firebase' ? 6 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'demo' ? 'Demo 模式可留空' : '至少 6 位'}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  我希望接收的聊天语言
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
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
              <div className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white transition cursor-pointer"
            >
              {loading
                ? '处理中...'
                : tab === 'signup'
                  ? '创建账号并进入'
                  : '登录'}
            </button>
          </form>

          {mode === 'firebase' && (
            <>
              <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
                <div className="h-px flex-1 bg-slate-800" />
                或
                <div className="h-px flex-1 bg-slate-800" />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-white transition cursor-pointer"
              >
                使用 Google 账号登录
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
