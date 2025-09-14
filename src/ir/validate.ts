import { NarrativeIR } from '../types/ir';
import { Diagnostic } from '@yuxilabs/storymode-core';
import { NARRATIVE_NO_SCENES } from '../diagnostics/codes';

/**
 * Perform minimal structural validation on a NarrativeIR.
 * Currently only checks presence of at least one scene (mirrors compile-time check).
 */
export function validateNarrativeIR(ir: NarrativeIR): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  if (!ir.scenes.length) {
    diagnostics.push({
      code: NARRATIVE_NO_SCENES,
      message: 'Narrative contains no scenes.',
      severity: 'warning',
      range: ir.sourceMap.find(m => m.kind === 'Narrative')?.range || { start: { line: 0, column: 0 }, end: { line: 0, column: 0 } }
    } as Diagnostic);
  }
  return diagnostics;
}
