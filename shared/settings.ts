import { z } from 'zod';
import type { LearningDocument } from '@/shared/learning-document';
import { leetcodeDomainSchema } from '@/shared/leetcode-domain';

const SUPPORTED_LANGUAGES = ['en', 'zh-CN'] as const;

export const languageSchema = z.enum(SUPPORTED_LANGUAGES, {
  error: (issue) =>
    `Unsupported language: ${String(issue.input)}. Supported languages: ${SUPPORTED_LANGUAGES.join(', ')}`,
});
export type Language = z.infer<typeof languageSchema>;

const DEFAULT_LANGUAGE: Language = 'en';

function selectLanguage(browserLanguages: readonly string[]): Language {
  for (const browserLanguage of browserLanguages) {
    const exactMatch = getSupportedLanguage(browserLanguage);
    if (exactMatch) return exactMatch;

    const baseLanguage = browserLanguage.split('-')[0];
    const baseMatch = getSupportedLanguage(baseLanguage);
    if (baseMatch) return baseMatch;
    if (baseLanguage === 'zh') {
      return 'zh-CN';
    }
  }

  return DEFAULT_LANGUAGE;
}

function getSupportedLanguage(language: unknown): Language | undefined {
  return languageSchema.safeParse(language).data;
}

export const SETTINGS_CONSTRAINTS = {
  maxNewCardsPerDay: { min: 0, max: 100 },
} as const;

function boundedWholeNumber(label: string, bounds: { min: number; max: number }) {
  const wholeNumberError = `${label} must be a whole number`;
  const rangeError = `${label} must be between ${bounds.min} and ${bounds.max}`;
  return z
    .number({ error: wholeNumberError })
    .refine(Number.isInteger, { error: wholeNumberError })
    .min(bounds.min, { error: rangeError })
    .max(bounds.max, { error: rangeError });
}

export const settingsSchema = z.object({
  maxNewCardsPerDay: boundedWholeNumber('Max new cards per day', SETTINGS_CONSTRAINTS.maxNewCardsPerDay),
  theme: z.enum(['system', 'light', 'dark'], { error: 'Theme must be "system", "light", or "dark"' }),
  resetEditorWhenDue: z.boolean({ error: 'Reset editor when due must be a boolean' }),
  openRatingAfterSolving: z.boolean(),
  language: languageSchema,
  preferredLeetcodeSite: leetcodeDomainSchema.or(z.literal('neetcode.io')),
});
export type Settings = z.infer<typeof settingsSchema>;
export type Theme = Settings['theme'];

// A site-specific opt-in must not start replacing drafts on the other site.
// Normalize old local data, imports and synced settings to one preference.
export const storedSettingsSchema = settingsSchema
  .partial()
  .extend({
    resetEditorOnReviewQueue: z.boolean().optional(),
    resetNeetcodeEditorOnReviewQueue: z.boolean().optional(),
  })
  .transform(({ resetEditorOnReviewQueue, resetNeetcodeEditorOnReviewQueue, ...settings }) => {
    if (resetEditorOnReviewQueue !== undefined || resetNeetcodeEditorOnReviewQueue !== undefined) {
      settings.resetEditorWhenDue ??= resetEditorOnReviewQueue === true && resetNeetcodeEditorOnReviewQueue === true;
    }
    return settings;
  });

// Language defaults are resolved from browser preferences by the caller.
export const DEFAULT_SETTINGS = {
  maxNewCardsPerDay: 3,
  theme: 'system',
  preferredLeetcodeSite: 'leetcode.com',
  openRatingAfterSolving: true,
  resetEditorWhenDue: false,
} satisfies Omit<Settings, 'language'>;

const SETTING_KEYS = settingsSchema.keyof().options;

function resolveSettings(overrides: Partial<Settings>, fallbackLanguage: Language): Settings {
  const entries = SETTING_KEYS.map((key) => [
    key,
    overrides[key] ?? (key === 'language' ? fallbackLanguage : DEFAULT_SETTINGS[key]),
  ]);
  return settingsSchema.parse(Object.fromEntries(entries));
}

// Updates use only own settings; undefined means no change.
export const settingsUpdateSchema = z.preprocess((changes) => {
  if (typeof changes !== 'object' || changes === null || Array.isArray(changes)) return changes;
  return Object.fromEntries(
    SETTING_KEYS.filter((key) => Object.hasOwn(changes, key))
      .map((key) => [key, Reflect.get(changes, key)])
      .filter(([, value]) => value !== undefined)
  );
}, settingsSchema.partial());
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;

export function detectBrowserLanguage(): Language {
  const browserLanguages = typeof navigator !== 'undefined' ? navigator.languages : [];
  return selectLanguage(browserLanguages);
}

export function resolveLearningDocumentSettings(document: LearningDocument): Settings {
  return resolveSettings(document.settings, document.settings.language ?? detectBrowserLanguage());
}
