import { StoryFile, Diagnostic } from '@yuxilabs/storymode-core';
import { StoryIR } from './types/ir';
import { CompileResult } from './types/result';

export function compileStory(ast: StoryFile): CompileResult<StoryIR> {
  const start = performance.now();
  const diagnostics: Diagnostic[] = [];
  const ir: StoryIR = {
    kind: 'StoryIR',
    id: ast.id ?? '',
    metadata: Object.fromEntries(ast.metadata.map(m => [m.key, m.value])),
    sourceMap: []
  };
  const durationMs = performance.now() - start;
  return { ir, diagnostics, stats: { durationMs, nodes: 1 + ast.metadata.length } };
}
