export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
}

export type SupportedLanguageCode =
  | 'zh-CN'
  | 'ja'
  | 'en'
  | 'ko'
  | 'es'
  | 'fr'
  | 'de';

export const SUPPORTED_LANGUAGES: Array<
  LanguageOption & { code: SupportedLanguageCode }
> = [
  { code: 'zh-CN', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
];

export const DEFAULT_LANGUAGE: SupportedLanguageCode = 'zh-CN';

export function resolveSupportedLanguage(
  code: string | undefined | null,
): SupportedLanguageCode {
  const norm = (code ?? '').trim().toLowerCase();
  if (norm.startsWith('zh')) return 'zh-CN';
  if (norm.startsWith('ja')) return 'ja';
  if (norm.startsWith('ko')) return 'ko';
  if (norm.startsWith('es')) return 'es';
  if (norm.startsWith('fr')) return 'fr';
  if (norm.startsWith('de')) return 'de';
  if (norm.startsWith('en')) return 'en';
  return DEFAULT_LANGUAGE;
}

export function getLanguageOption(code: string): LanguageOption {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ?? {
      code,
      name: code,
      nativeName: code,
    }
  );
}

export function normalizeLangCode(code: string | undefined | null): string {
  if (!code) return 'auto';
  return code.trim().toLowerCase();
}

export function isSameLanguage(
  sourceLang: string | undefined | null,
  targetLang: string,
): boolean {
  const src = normalizeLangCode(sourceLang);
  const tgt = normalizeLangCode(targetLang);
  if (!src || src === 'auto') return false;
  if (src === tgt) return true;
  // Treat zh-CN vs zh-TW as distinct, but en-US vs en as same
  if (!src.startsWith('zh') && !tgt.startsWith('zh')) {
    return src.split('-')[0] === tgt.split('-')[0];
  }
  return false;
}

export function makeDmKey(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateInviteCode(length = 6): string {
  let result = '';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      result += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      result +=
        INVITE_ALPHABET[Math.floor(Math.random() * INVITE_ALPHABET.length)];
    }
  }
  return result;
}
