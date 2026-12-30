import {
  DEFAULT_GEMINI_MODEL,
  type ByokSettings,
  type CachedTranslation,
  type TokenUsage,
} from '@linguaflow/core';

const SETTINGS_KEY = 'linguaflow:byok:v1';
const USAGE_KEY = 'linguaflow:token_usage:v1';
const DB_NAME = 'linguaflow-translations-v1';
const STORE_NAME = 'translations';

export function loadByokSettings(): ByokSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { apiKey: '', model: DEFAULT_GEMINI_MODEL, autoTranslate: true };
    }
    const parsed = JSON.parse(raw) as Partial<ByokSettings>;
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model:
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model
          : DEFAULT_GEMINI_MODEL,
      autoTranslate:
        typeof parsed.autoTranslate === 'boolean' ? parsed.autoTranslate : true,
    };
  } catch {
    return { apiKey: '', model: DEFAULT_GEMINI_MODEL, autoTranslate: true };
  }
}

export function saveByokSettings(settings: ByokSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadTokenUsage(): TokenUsage {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return { promptTokens: 0, outputTokens: 0, totalTokens: 0 };
    const parsed = JSON.parse(raw) as Partial<TokenUsage>;
    return {
      promptTokens: Number(parsed.promptTokens) || 0,
      outputTokens: Number(parsed.outputTokens) || 0,
      totalTokens: Number(parsed.totalTokens) || 0,
    };
  } catch {
    return { promptTokens: 0, outputTokens: 0, totalTokens: 0 };
  }
}

export function addTokenUsage(delta: TokenUsage): TokenUsage {
  const current = loadTokenUsage();
  const next: TokenUsage = {
    promptTokens: current.promptTokens + delta.promptTokens,
    outputTokens: current.outputTokens + delta.outputTokens,
    totalTokens: current.totalTokens + delta.totalTokens,
  };
  localStorage.setItem(USAGE_KEY, JSON.stringify(next));
  return next;
}

export function resetTokenUsage(): TokenUsage {
  const zero = { promptTokens: 0, outputTokens: 0, totalTokens: 0 };
  localStorage.setItem(USAGE_KEY, JSON.stringify(zero));
  return zero;
}

function openCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'cacheKey' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function makeCacheKey(messageId: string, targetLanguage: string): string {
  return `${messageId}::${targetLanguage}`;
}

export async function getCachedTranslations(
  messageIds: string[],
  targetLanguage: string,
): Promise<Record<string, CachedTranslation>> {
  if (messageIds.length === 0 || typeof indexedDB === 'undefined') return {};
  try {
    const db = await openCacheDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const result: Record<string, CachedTranslation> = {};

      let pending = messageIds.length;
      for (const messageId of messageIds) {
        const req = store.get(makeCacheKey(messageId, targetLanguage));
        req.onsuccess = () => {
          const val = req.result as
            | (CachedTranslation & { cacheKey: string })
            | undefined;
          if (val) {
            result[messageId] = val;
          }
          pending -= 1;
          if (pending === 0) resolve(result);
        };
        req.onerror = () => {
          pending -= 1;
          if (pending === 0) resolve(result);
        };
      }
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return {};
  }
}

export async function putCachedTranslations(
  items: CachedTranslation[],
): Promise<void> {
  if (items.length === 0 || typeof indexedDB === 'undefined') return;
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const item of items) {
        store.put({
          ...item,
          cacheKey: makeCacheKey(item.messageId, item.targetLanguage),
        });
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal: translation still renders from memory
  }
}

export async function clearTranslationCache(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}
