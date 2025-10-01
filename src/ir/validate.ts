import { NarrativeIR } from '../types/ir.js';
import { Diagnostic } from '@yuxilabs/storymode-core';
import { NARRATIVE_NO_SCENES } from '../diagnostics/codes.js';
import { t, resolveLocale } from '../i18n/messages.js';

/**
 * Perform minimal structural validation on a NarrativeIR.
 * Currently only checks presence of at least one scene (mirrors compile-time check).
 */
export function validateNarrativeIR(ir: NarrativeIR, opt?: { locale?: 'en' | 'zh' }): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const locale = resolveLocale(opt);
  if (!ir.scenes.length) {
    diagnostics.push({
      code: NARRATIVE_NO_SCENES,
      message: t(NARRATIVE_NO_SCENES, locale),
      severity: 'warning',
      range: ir.sourceMap.find(m => m.kind === 'Narrative')?.range || { start: { line: 0, column: 0 }, end: { line: 0, column: 0 } }
    } as Diagnostic);
  }
  return diagnostics;
}
