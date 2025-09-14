import { NarrativeFile, Diagnostic, STORYMODE_CORE_VERSION } from '@yuxilabs/storymode-core';
import { NarrativeIR, NodeSourceMap } from './types/ir';
import { CompileResult, CompileOptions } from './types/result';
import { UNEXPECTED_AST_KIND, MISSING_NARRATIVE_ID, DUP_SCENE_ID, EMPTY_SCENE_ID, NARRATIVE_NO_SCENES } from './diagnostics/codes';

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

  if (ast.kind !== 'NarrativeFile') {
    push({
      code: UNEXPECTED_AST_KIND,
      message: `Expected NarrativeFile AST, received kind=${(ast as any).kind}`,
      severity: 'error',
      range: ast.range
    });
    return finalize<NarrativeIR>(null, diagnostics, start, 0, undefined, options);
  }

  if ((options?.strictIds ?? true) && (!ast.id || ast.id.trim() === '')) {
    push({
      code: MISSING_NARRATIVE_ID,
      message: 'Narrative id is missing or empty during transform.',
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
      message: 'Narrative contains no scenes.',
      severity: 'warning',
      range: ast.range
    });
  }

  const scenes = ast.scenes.map((scene, index) => {
    if (!scene.id || scene.id.trim() === '') {
      push({
        code: EMPTY_SCENE_ID,
        message: `Scene at index ${index} has empty id`,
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
        message: `Scene id '${id}' appears ${count} times`,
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
