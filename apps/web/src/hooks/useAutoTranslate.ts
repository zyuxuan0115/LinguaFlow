import { useEffect, useRef, useState } from 'react';
import {
  isSameLanguage,
  translateMessagesBatch,
  type ByokSettings,
  type CachedTranslation,
  type ChatMessage,
  type TokenUsage,
} from '@linguaflow/core';
import {
  addTokenUsage,
  getCachedTranslations,
  putCachedTranslations,
} from '../lib/storage';

export interface TranslationEntry {
  translatedText: string;
  detectedLanguage: string;
  model: string;
  fromCache: boolean;
  skipped: boolean;
}

interface UseAutoTranslateParams {
  messages: ChatMessage[];
  currentUid: string;
  targetLanguage: string;
  settings: ByokSettings;
  onTokenUsageUpdate: (usage: TokenUsage) => void;
}

export function useAutoTranslate({
  messages,
  currentUid,
  targetLanguage,
  settings,
  onTokenUsageUpdate,
}: UseAutoTranslateParams) {
  const [translations, setTranslations] = useState<
    Record<string, TranslationEntry>
  >({});
  const [translatingIds, setTranslatingIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef<Set<string>>(new Set());
  const translationsRef = useRef<Record<string, TranslationEntry>>({});
  translationsRef.current = translations;

  const mountedRef = useRef(true);
  const activeTargetLangRef = useRef(targetLanguage);
  activeTargetLangRef.current = targetLanguage;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset in-memory map when targetLanguage changes
  useEffect(() => {
    setTranslations({});
    inFlightRef.current.clear();
    setTranslatingIds(new Set());
    setError(null);
  }, [targetLanguage]);

  useEffect(() => {
    if (messages.length === 0) return;

    const runLang = targetLanguage;

    const run = async () => {
      const isStale = () =>
        !mountedRef.current || activeTargetLangRef.current !== runLang;

      // 1. Check IndexedDB cache for any messages not in state
      const uncachedIds = messages
        .map((m) => m.id)
        .filter((id) => !translationsRef.current[id]);

      let cachedMap: Record<string, CachedTranslation> = {};
      if (uncachedIds.length > 0) {
        cachedMap = await getCachedTranslations(uncachedIds, runLang);
        if (isStale()) return;

        const cacheEntries: Record<string, TranslationEntry> = {};
        for (const [id, item] of Object.entries(cachedMap)) {
          cacheEntries[id] = {
            translatedText: item.translatedText,
            detectedLanguage: item.detectedLanguage,
            model: item.model,
            fromCache: true,
            skipped: false,
          };
        }
        if (Object.keys(cacheEntries).length > 0) {
          setTranslations((prev) => ({ ...prev, ...cacheEntries }));
        }
      }

      // 2. Skip network calls if BYOK key is not set or auto-translate disabled
      if (!settings.autoTranslate || !settings.apiKey.trim()) {
        return;
      }

      // 3. Find messages that still need live translation
      const needed = messages.filter((m) => {
        if (!m.originalText.trim()) return false;
        if (translationsRef.current[m.id] || cachedMap[m.id]) return false;
        if (inFlightRef.current.has(m.id)) return false;
        if (
          m.senderId === currentUid &&
          isSameLanguage(m.sourceLanguage, runLang)
        ) {
          return false;
        }
        if (isSameLanguage(m.sourceLanguage, runLang)) {
          return false;
        }
        return true;
      });

      if (needed.length === 0) return;

      // Batch up to 12 messages per Gemini call to protect RPM & save tokens
      const batch = needed.slice(-12);
      for (const m of batch) inFlightRef.current.add(m.id);
      setTranslatingIds(new Set(inFlightRef.current));
      setError(null);

      try {
        const firstIdx = messages.findIndex((m) => m.id === batch[0].id);
        const contextMessages = messages
          .slice(Math.max(0, firstIdx - 6), Math.max(0, firstIdx))
          .map((m) => ({
            senderName: m.senderName,
            originalText: m.originalText,
          }));

        const { results, usage } = await translateMessagesBatch({
          apiKey: settings.apiKey,
          model: settings.model,
          targetLanguage: runLang,
          messages: batch.map((m) => ({
            id: m.id,
            senderName: m.senderName,
            originalText: m.originalText,
            sourceLanguage: m.sourceLanguage,
          })),
          contextMessages,
        });

        if (isStale()) return;

        if (usage.totalTokens > 0) {
          const total = addTokenUsage(usage);
          onTokenUsageUpdate(total);
        }

        const newEntries: Record<string, TranslationEntry> = {};
        const toCache: CachedTranslation[] = [];

        for (const m of batch) {
          const r = results[m.id];
          if (!r) continue;
          newEntries[m.id] = {
            translatedText: r.translatedText,
            detectedLanguage: r.detectedLanguage,
            model: settings.model,
            fromCache: false,
            skipped: r.skipped,
          };
          toCache.push({
            messageId: m.id,
            targetLanguage: runLang,
            translatedText: r.translatedText,
            detectedLanguage: r.detectedLanguage,
            model: settings.model,
            createdAtMs: Date.now(),
          });
        }

        setTranslations((prev) => ({ ...prev, ...newEntries }));
        await putCachedTranslations(toCache);
      } catch (err) {
        if (!isStale()) {
          const message =
            err instanceof Error ? err.message : 'Translation failed';
          setError(message);
        }
      } finally {
        for (const m of batch) inFlightRef.current.delete(m.id);
        if (!isStale()) {
          setTranslatingIds(new Set(inFlightRef.current));
        }
      }
    };

    const timer = window.setTimeout(run, 40);
    return () => {
      window.clearTimeout(timer);
    };
  }, [
    messages,
    currentUid,
    targetLanguage,
    settings.apiKey,
    settings.model,
    settings.autoTranslate,
    onTokenUsageUpdate,
  ]);

  return {
    translations,
    translatingIds,
    error,
    clearError: () => setError(null),
  };
}
