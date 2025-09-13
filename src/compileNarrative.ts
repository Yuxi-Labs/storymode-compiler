import { NarrativeFile, Diagnostic } from '@yuxilabs/storymode-core';
import { NarrativeIR } from './types/ir';
import { CompileResult } from './types/result';

export function compileNarrative(ast: NarrativeFile): CompileResult<NarrativeIR> {
  const start = performance.now();
  const diagnostics: Diagnostic[] = [];
  const ir: NarrativeIR = {
    kind: 'NarrativeIR',
    id: ast.id ?? '',
    scenes: ast.scenes.map((scene, i) => ({
      id: scene.id,
      index: i,
      range: scene.range
    })),
    sourceMap: []
  };
  const durationMs = performance.now() - start;
  return { ir, diagnostics, stats: { durationMs, nodes: 1 + ast.scenes.length } };
}
