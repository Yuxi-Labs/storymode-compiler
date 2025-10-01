import { STORYMODE_CORE_VERSION, NarrativeFile, Diagnostic } from '@yuxilabs/storymode-core';
import { NarrativeIR, NodeSourceMap } from './types/ir.js';
import { CompileResult, CompileOptions } from './types/result.js';
import { UNEXPECTED_AST_KIND, MISSING_NARRATIVE_ID, DUP_SCENE_ID, EMPTY_SCENE_ID, NARRATIVE_NO_SCENES } from './diagnostics/codes.js';
import { t, resolveLocale } from './i18n/messages.js';

export function compileNarrative(ast: NarrativeFile, options?: CompileOptions): CompileResult<NarrativeIR> {
  if (options?.cache?.narrative && options.cache.narrative.has(ast as any)) {
    return options.cache.narrative.get(ast as any)! as CompileResult<NarrativeIR>;
  }
  options?.hooks?.beforeNarrative?.(ast, options);
  const start = performance.now();
  const diagnostics: Diagnostic[] = [];
  const push = (d: Diagnostic) => {
    const override = options?.severityOverrides?.[d.code || ''];
    if (override) d.severity = override;
    diagnostics.push(d);
    options?.onDiagnostic?.(d);
  };

  const locale = resolveLocale(options);

  if (ast.kind !== 'NarrativeFile') {
    push({
      code: UNEXPECTED_AST_KIND,
      message: t(UNEXPECTED_AST_KIND, locale, { expected: 'NarrativeFile', actual: (ast as any).kind }),
      severity: 'error',
      range: ast.range
    });
    return finalize<NarrativeIR>(null, diagnostics, start, 0, undefined, options);
  }

  if ((options?.strictIds ?? true) && (!ast.id || ast.id.trim() === '')) {
    push({
      code: MISSING_NARRATIVE_ID,
      message: t(MISSING_NARRATIVE_ID, locale),
      severity: 'error',
      range: ast.range
    });
    return finalize<NarrativeIR>(null, diagnostics, start, 0, undefined, options);
  }

  const sourceMap: NodeSourceMap[] = [];
  if (options?.collectSourceMap !== false) {
    sourceMap.push({ kind: 'Narrative', id: ast.id, range: simplifyRange(ast.range) });
  }

  const sceneIdCounts: Record<string, number> = {};

  if (ast.scenes.length === 0) {
    push({
      code: NARRATIVE_NO_SCENES,
      message: t(NARRATIVE_NO_SCENES, locale),
      severity: 'warning',
      range: ast.range
    });
  }

  const scenes = ast.scenes.map((scene: any, index: number) => {
    if (!scene.id || scene.id.trim() === '') {
      push({
        code: EMPTY_SCENE_ID,
        message: t(EMPTY_SCENE_ID, locale, { index }),
        severity: 'error',
        range: scene.range
      });
    } else {
      sceneIdCounts[scene.id] = (sceneIdCounts[scene.id] || 0) + 1;
    }
    if (options?.collectSourceMap !== false) {
      sourceMap.push({ kind: 'Scene', id: scene.id, range: simplifyRange(scene.range) });
    }
    return { id: scene.id, index, range: simplifyRange(scene.range) };
  });

  for (const [id, count] of Object.entries(sceneIdCounts)) {
    if (count > 1) {
      push({
        code: DUP_SCENE_ID,
        message: t(DUP_SCENE_ID, locale, { id, count }),
        severity: 'error',
        range: ast.range
      });
    }
  }

  // If any fatal (error) diagnostics concerning id duplication or empties and strictIds true, nullify IR.
  const hasFatal = diagnostics.some(d => d.severity === 'error');
  if (hasFatal && (options?.strictIds ?? true)) {
    return finalize<NarrativeIR>(null, diagnostics, start, 0, { Narrative: 1, Scene: scenes.length }, options);
  }

  const ir: NarrativeIR = {
    kind: 'NarrativeIR',
    id: ast.id,
    scenes,
    sourceMap: (options?.collectSourceMap === false) ? [] : sourceMap
  };

  const nodesCount = 1 + scenes.length;
  const result = finalize(ir, diagnostics, start, nodesCount, { Narrative: 1, Scene: scenes.length }, options);
  options?.hooks?.afterNarrative?.(result, options);
  if (options?.cache?.narrative) {
    options.cache.narrative.set(ast as any, result);
  }
  return result;
}

function finalize<TIR>(
  ir: TIR | null,
  diagnostics: Diagnostic[],
  start: number,
  nodes: number,
  kinds?: Record<string, number>,
  options?: CompileOptions
): CompileResult<TIR> {
  const durationMs = performance.now() - start;
  return {
    ir,
    diagnostics,
    stats: {
      durationMs,
      nodes,
      kinds,
      coreVersion: options?.embedCoreVersion ? STORYMODE_CORE_VERSION : undefined
    }
  };
}

function simplifyRange(r: any) {
  return {
    start: { line: r.start.line, column: r.start.column },
    end: { line: r.end.line, column: r.end.column }
  };
}
