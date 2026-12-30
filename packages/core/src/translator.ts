import { getLanguageOption } from './languages';
import type {
  GeminiModelInfo,
  TokenUsage,
  TranslationBatchItem,
  TranslationResultItem,
} from './types';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';

export const PRESET_GEMINI_MODELS: GeminiModelInfo[] = [
  {
    id: 'gemini-helium',
    displayName: 'Gemini Helium (Recommended)',
    description: 'Fast, high-efficiency model with minimal thinking for instant chat translation',
  },
  {
    id: 'gemini-flash-latest',
    displayName: 'Gemini Flash (Latest Alias)',
    description: 'Automatically points to the latest stable Flash release',
  },
  {
    id: 'gemini-3-flash-preview',
    displayName: 'Gemini 3 Flash Preview',
    description: 'Balanced speed and quality for conversational nuance',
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

function supportsMinimalThinking(model: string): boolean {
  const m = model.toLowerCase();
  return (
    m.includes('helium') ||
    m.includes('gemini-3') ||
    m.includes('gemini-4') ||
    m.includes('flash-latest')
  );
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
  const systemPrompt = [
    `You are a real-time chat translator for LinguaFlow.`,
    `Translate each item in "messages_to_translate" into natural, conversational ${targetLangInfo.name} (${targetLangInfo.nativeName}, BCP-47 code: ${targetLangInfo.code}).`,
    `Rules:`,
    `1. Preserve tone, slang, emojis, code snippets, URLs, and @mentions.`,
    `2. Use "recent_context" ONLY to resolve pronouns, tone, and ambiguity; do NOT include context items in the output.`,
    `3. If a message is ALREADY in ${targetLangInfo.name}, return it unchanged and set "skipped": true.`,
    `4. Always return one output object per input message with the exact same "id".`,
    `5. Return ONLY valid JSON matching the requested schema.`,
  ].join('\n');

  const userPayload = {
    target_language: `${targetLangInfo.name} (${targetLangInfo.code})`,
    recent_context: contextMessages.slice(-8).map((c) => ({
      sender: c.senderName,
      text: c.originalText,
    })),
    messages_to_translate: messages.map((m) => ({
      id: m.id,
      sender: m.senderName,
      text: m.originalText,
    })),
  };

  const baseGenerationConfig: Record<string, unknown> = {
    temperature: 0.2,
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

  const buildBody = (withThinkingConfig: boolean) => ({
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: JSON.stringify(userPayload) }],
      },
    ],
    generationConfig: withThinkingConfig
      ? {
          ...baseGenerationConfig,
          thinkingConfig: { thinkingLevel: 'MINIMAL' },
        }
      : baseGenerationConfig,
  });

  let data: GeminiGenerateResponse;
  const tryThinking = supportsMinimalThinking(model);

  try {
    data = await callGeminiGenerate(apiKey, model, buildBody(tryThinking), signal);
  } catch (err) {
    // Gracefully fall back if a specific model doesn't support thinkingConfig
    const msg = err instanceof Error ? err.message : String(err);
    if (tryThinking && /thinking/i.test(msg)) {
      data = await callGeminiGenerate(apiKey, model, buildBody(false), signal);
    } else {
      throw err;
    }
  }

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

  // Keep presets at the top if not duplicated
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
