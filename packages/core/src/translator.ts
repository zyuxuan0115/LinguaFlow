import { getLanguageOption } from './languages';
import type {
  GeminiModelInfo,
  TokenUsage,
  TranslationBatchItem,
  TranslationResultItem,
} from './types';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const PRESET_GEMINI_MODELS: GeminiModelInfo[] = [
  {
    id: 'gemini-3.5-flash-lite',
    displayName: 'Gemini 3.5 Flash-Lite (极速推荐)',
    description: 'Ultra-low latency & lowest cost, built for real-time chat translation',
  },
  {
    id: 'gemini-flash-lite-latest',
    displayName: 'Gemini Flash-Lite (Latest Alias)',
    description: 'Always points to the newest ultra-fast Flash-Lite model',
  },
  {
    id: 'gemini-2.5-flash-lite',
    displayName: 'Gemini 2.5 Flash-Lite (thinking=0)',
    description: 'Fast legacy Flash-Lite with thinking disabled',
  },
  {
    id: 'gemini-flash-latest',
    displayName: 'Gemini Flash (Latest Alias)',
    description: 'Higher nuance with fast Flash latency',
  },
  {
    id: 'gemini-helium',
    displayName: 'Gemini Helium (高精度 / 较慢)',
    description: 'Heavy reasoning model — higher quality but higher latency',
  },
];

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

function getThinkingConfig(model: string): Record<string, unknown> | null {
  const m = model.toLowerCase();
  if (m.includes('2.5')) {
    return { thinkingBudget: 0 };
  }
  if (
    m.includes('helium') ||
    m.includes('gemini-3') ||
    m.includes('gemini-4') ||
    m.includes('flash-latest') ||
    m.includes('flash-lite-latest')
  ) {
    return { thinkingLevel: 'MINIMAL' };
  }
  return null;
}

async function callGeminiGenerate(
  apiKey: string,
  model: string,
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<GeminiGenerateResponse> {
  const cleanModel = model.replace(/^models\//, '').trim() || DEFAULT_GEMINI_MODEL;
  const url = `${GEMINI_API_BASE}/models/${encodeURIComponent(cleanModel)}:generateContent`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey.trim(),
    },
    body: JSON.stringify(body),
    signal,
  });

  const data = (await response.json()) as GeminiGenerateResponse;

  if (!response.ok) {
    const msg = data.error?.message || `Gemini API error (${response.status})`;
    throw new Error(msg);
  }

  return data;
}

async function callWithThinkingFallback(
  apiKey: string,
  model: string,
  buildBody: (thinkingConfig: Record<string, unknown> | null) => Record<string, unknown>,
  signal?: AbortSignal,
): Promise<GeminiGenerateResponse> {
  const thinkingConfig = getThinkingConfig(model);
  try {
    return await callGeminiGenerate(apiKey, model, buildBody(thinkingConfig), signal);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (thinkingConfig && /thinking/i.test(msg)) {
      // If MINIMAL is unsupported on a specific model, try LOW before omitting
      if (thinkingConfig.thinkingLevel === 'MINIMAL') {
        try {
          return await callGeminiGenerate(
            apiKey,
            model,
            buildBody({ thinkingLevel: 'LOW' }),
            signal,
          );
        } catch {
          return await callGeminiGenerate(apiKey, model, buildBody(null), signal);
        }
      }
      return await callGeminiGenerate(apiKey, model, buildBody(null), signal);
    }
    throw err;
  }
}

export interface TranslateBatchParams {
  apiKey: string;
  model?: string;
  targetLanguage: string;
  messages: TranslationBatchItem[];
  contextMessages?: Array<{ senderName: string; originalText: string }>;
  signal?: AbortSignal;
}

export interface TranslateBatchOutput {
  results: Record<string, TranslationResultItem>;
  usage: TokenUsage;
}

export async function translateMessagesBatch(
  params: TranslateBatchParams,
): Promise<TranslateBatchOutput> {
  const {
    apiKey,
    model = DEFAULT_GEMINI_MODEL,
    targetLanguage,
    messages,
    contextMessages = [],
    signal,
  } = params;

  if (!apiKey.trim()) {
    throw new Error('Missing Gemini API key');
  }

  if (messages.length === 0) {
    return {
      results: {},
      usage: { promptTokens: 0, outputTokens: 0, totalTokens: 0 },
    };
  }

  const targetLangInfo = getLanguageOption(targetLanguage);

  // Fast path for single real-time chat message:
  // Plain text output skips JSON schema overhead & cuts output tokens by ~65%
  if (messages.length === 1) {
    const single = messages[0];
    const recentCtx = contextMessages.slice(-4);
    const contextBlock =
      recentCtx.length > 0
        ? `Recent context (do not translate):\n${recentCtx
            .map((c) => `${c.senderName}: ${c.originalText}`)
            .join('\n')}\n\n`
        : '';

    const systemPrompt = `Translate the user's chat message into natural, conversational ${targetLangInfo.name} (${targetLangInfo.nativeName}). Preserve tone, slang, emojis, code, and URLs. If already in ${targetLangInfo.name}, return it unchanged. Output ONLY the translated text with no quotes or explanation.`;

    const data = await callWithThinkingFallback(
      apiKey,
      model,
      (thinkingConfig) => ({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [
          {
            role: 'user',
            parts: [{ text: `${contextBlock}Message to translate:\n${single.originalText}` }],
          },
        ],
        generationConfig: {
          temperature: 0.15,
          ...(thinkingConfig ? { thinkingConfig } : {}),
        },
      }),
      signal,
    );

    const translatedText =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    if (!translatedText) {
      throw new Error('Gemini returned an empty translation response');
    }

    const skipped = translatedText === single.originalText.trim();
    return {
      results: {
        [single.id]: {
          id: single.id,
          translatedText,
          detectedLanguage: single.sourceLanguage || 'auto',
          skipped,
        },
      },
      usage: {
        promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: data.usageMetadata?.totalTokenCount ?? 0,
      },
    };
  }

  // Batch path for 2+ messages (e.g. opening a room with unread history)
  const systemPrompt = [
    `Translate each item in "messages" into natural, conversational ${targetLangInfo.name} (${targetLangInfo.nativeName}, ${targetLangInfo.code}).`,
    `Preserve tone, slang, emojis, code, and URLs. Use "context" only for disambiguation.`,
    `If an item is already in ${targetLangInfo.name}, return it unchanged with "skipped": true.`,
    `Return JSON matching the schema with one item per input id.`,
  ].join(' ');

  const userPayload = {
    context: contextMessages.slice(-6).map((c) => `${c.senderName}: ${c.originalText}`),
    messages: messages.map((m) => ({
      id: m.id,
      sender: m.senderName,
      text: m.originalText,
    })),
  };

  const baseGenerationConfig: Record<string, unknown> = {
    temperature: 0.15,
    responseMimeType: 'application/json',
    responseSchema: {
      type: 'OBJECT',
      properties: {
        translations: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              id: { type: 'STRING' },
              translatedText: { type: 'STRING' },
              detectedLanguage: { type: 'STRING' },
              skipped: { type: 'BOOLEAN' },
            },
            required: ['id', 'translatedText', 'detectedLanguage', 'skipped'],
          },
        },
      },
      required: ['translations'],
    },
  };

  const data = await callWithThinkingFallback(
    apiKey,
    model,
    (thinkingConfig) => ({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: JSON.stringify(userPayload) }] }],
      generationConfig: thinkingConfig
        ? { ...baseGenerationConfig, thinkingConfig }
        : baseGenerationConfig,
    }),
    signal,
  );

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty translation response');
  }

  const parsed = JSON.parse(rawText) as {
    translations?: TranslationResultItem[];
  };

  const results: Record<string, TranslationResultItem> = {};
  for (const item of parsed.translations ?? []) {
    if (item && typeof item.id === 'string') {
      results[item.id] = {
        id: item.id,
        translatedText: item.translatedText,
        detectedLanguage: item.detectedLanguage || 'auto',
        skipped: Boolean(item.skipped),
      };
    }
  }

  const usage: TokenUsage = {
    promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
    totalTokens: data.usageMetadata?.totalTokenCount ?? 0,
  };

  return { results, usage };
}

export async function testGeminiConnection(
  apiKey: string,
  model = DEFAULT_GEMINI_MODEL,
): Promise<{ ok: boolean; latencyMs: number; sample: string }> {
  const started = performance.now();
  const out = await translateMessagesBatch({
    apiKey,
    model,
    targetLanguage: 'en',
    messages: [
      {
        id: 'ping',
        senderName: 'System',
        originalText: '你好，世界！',
      },
    ],
  });
  const latencyMs = Math.round(performance.now() - started);
  return {
    ok: Boolean(out.results.ping?.translatedText),
    latencyMs,
    sample: out.results.ping?.translatedText ?? '',
  };
}

export async function listAvailableGeminiModels(
  apiKey: string,
): Promise<GeminiModelInfo[]> {
  if (!apiKey.trim()) return PRESET_GEMINI_MODELS;

  const response = await fetch(`${GEMINI_API_BASE}/models?pageSize=100`, {
    headers: {
      'x-goog-api-key': apiKey.trim(),
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch models (${response.status})`);
  }

  const payload = (await response.json()) as {
    models?: Array<{
      name?: string;
      displayName?: string;
      description?: string;
      supportedGenerationMethods?: string[];
    }>;
  };

  const liveModels: GeminiModelInfo[] = (payload.models ?? [])
    .filter(
      (m) =>
        m.name &&
        m.name.includes('gemini') &&
        m.supportedGenerationMethods?.includes('generateContent'),
    )
    .map((m) => ({
      id: (m.name ?? '').replace(/^models\//, ''),
      displayName: m.displayName || (m.name ?? '').replace(/^models\//, ''),
      description: m.description,
    }));

  const seen = new Set<string>();
  const merged: GeminiModelInfo[] = [];
  for (const item of [...PRESET_GEMINI_MODELS, ...liveModels]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}
