import { describe, it, expect } from 'vitest';
import { compileNarrative } from '../compileNarrative';

describe('compileNarrative', () => {
  it('should compile minimal NarrativeFile AST', () => {
    const ast = {
      kind: 'NarrativeFile',
      id: 'narr1',
      scenes: [
        { id: 'sceneA', range: { start: { line: 1, column: 0 }, end: { line: 2, column: 0 } } }
      ]
    };
    const result = compileNarrative(ast as any);
    expect(result.ir?.id).toBe('narr1');
    expect(result.ir?.scenes[0].id).toBe('sceneA');
    expect(result.diagnostics.length).toBe(0);
  });
});
