// Simple i18n message catalog for compiler diagnostics.
// Extendable: add more locales or move to JSON if scale grows.
import {
  UNEXPECTED_AST_KIND,
  MISSING_STORY_ID,
  MISSING_NARRATIVE_ID,
  DUP_SCENE_ID,
  EMPTY_SCENE_ID,
  METADATA_VALUE_COLLAPSED,
  METADATA_KEY_NORMALIZED,
  NARRATIVE_NO_SCENES
} from '../diagnostics/codes.js';

export type Locale = 'en' | 'zh';

interface MessageMap {
  [code: string]: {
    en: string | ((ctx: any) => string);
    zh: string | ((ctx: any) => string);
  };
}

// For dynamic messages we use functions receiving a context object.
export const MESSAGES: MessageMap = {
  [UNEXPECTED_AST_KIND]: {
    en: (c: { expected: string; actual: string }) => `Expected ${c.expected} AST, received kind=${c.actual}`,
    zh: (c: { expected: string; actual: string }) => `预期 AST 类型为 ${c.expected}，但收到 kind=${c.actual}`
  },
  [MISSING_STORY_ID]: {
    en: 'Story id is missing or empty during transform.',
    zh: '在转换过程中缺少或空的故事 ID。'
  },
  [MISSING_NARRATIVE_ID]: {
    en: 'Narrative id is missing or empty during transform.',
    zh: '在转换过程中缺少或空的叙事 ID。'
  },
  [DUP_SCENE_ID]: {
    en: (c: { id: string; count: number }) => `Scene id '${c.id}' appears ${c.count} times`,
    zh: (c: { id: string; count: number }) => `场景 ID '${c.id}' 出现了 ${c.count} 次`
  },
  [EMPTY_SCENE_ID]: {
    en: (c: { index: number }) => `Scene at index ${c.index} has empty id`,
    zh: (c: { index: number }) => `索引 ${c.index} 的场景没有 ID`
  },
  [METADATA_VALUE_COLLAPSED]: {
    en: (c: { strategy: string; key: string; delimiter?: string }) => {
      switch (c.strategy) {
        case 'first': return `Metadata array collapsed via 'first': ${c.key}`;
        case 'last': return `Metadata array collapsed via 'last': ${c.key}`;
        case 'join': return `Metadata array joined (${c.delimiter}) for key: ${c.key}`;
        default: return `Array truncated to first element (strategy 'none') for key: ${c.key}`;
      }
    },
    zh: (c: { strategy: string; key: string; delimiter?: string }) => {
      switch (c.strategy) {
        case 'first': return `元数据数组按 'first' 策略折叠：${c.key}`;
        case 'last': return `元数据数组按 'last' 策略折叠：${c.key}`;
        case 'join': return `元数据数组以分隔符 (${c.delimiter}) 连接：${c.key}`;
        default: return `元数据数组按 'none' 策略截取首元素：${c.key}`;
      }
    }
  },
  [METADATA_KEY_NORMALIZED]: {
    en: (c: { from: string; to: string }) => `Metadata key normalized: ${c.from} -> ${c.to}`,
    zh: (c: { from: string; to: string }) => `元数据键已规范化：${c.from} -> ${c.to}`
  },
  [NARRATIVE_NO_SCENES]: {
    en: 'Narrative contains no scenes.',
    zh: '叙事不包含任何场景。'
  }
};

export function t(code: string, locale: Locale | undefined, ctx?: any): string {
  const entry = (MESSAGES as any)[code];
  const lang: Locale = (locale === 'zh' ? 'zh' : 'en');
  if (!entry) {
    return code; // fallback: just echo the code
  }
  const raw = entry[lang];
  return typeof raw === 'function' ? raw(ctx || {}) : raw;
}

export function resolveLocale(opt?: { locale?: Locale }): Locale {
  return opt?.locale === 'zh' ? 'zh' : 'en';
}