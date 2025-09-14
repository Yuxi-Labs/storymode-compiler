import { describe, it, expect } from 'vitest';
import { compileNarrative } from '../compileNarrative';

function range(startLine: number, endLine: number) {
  return { start: { line: startLine, column: 0, offset: 0 }, end: { line: endLine, column: 0, offset: 0 } } as any;
}

describe('compileNarrative', () => {
  it('should compile minimal NarrativeFile AST', () => {
    const ast = {
      kind: 'NarrativeFile',
      id: 'narr1',
      range: range(1,3),
      scenes: [
        { kind: 'Scene', id: 'sceneA', range: range(1,2), metadata: {} }
      ]
    } as any;
    const result = compileNarrative(ast);
    expect(result.ir?.id).toBe('narr1');
    expect(result.ir?.scenes[0].id).toBe('sceneA');
    expect(result.diagnostics.filter(d=>d.severity==='error').length).toBe(0);
  });

  it('should report duplicate scene ids', () => {
    const ast = {
      kind: 'NarrativeFile',
      id: 'narr2',
      range: range(1,6),
      scenes: [
        { kind: 'Scene', id: 'dup', range: range(1,2), metadata: {} },
        { kind: 'Scene', id: 'dup', range: range(3,4), metadata: {} }
      ]
    } as any;
    const result = compileNarrative(ast, { strictIds: true });
    expect(result.ir).toBeNull();
    expect(result.diagnostics.some(d=>d.code==='DUP_SCENE_ID')).toBe(true);
  });

  it('should allow duplicate scene ids if strictIds=false but still emit diagnostic', () => {
    const ast = {
      kind: 'NarrativeFile',
      id: 'narr3',
      range: range(1,6),
      scenes: [
        { kind: 'Scene', id: 'dup', range: range(1,2), metadata: {} },
        { kind: 'Scene', id: 'dup', range: range(3,4), metadata: {} }
      ]
    } as any;
    const result = compileNarrative(ast, { strictIds: false });
    expect(result.ir).not.toBeNull();
    expect(result.diagnostics.some(d=>d.code==='DUP_SCENE_ID')).toBe(true);
  });

  it('should warn when narrative has no scenes', () => {
    const ast = {
      kind: 'NarrativeFile',
      id: 'emptyN',
      range: range(1,2),
      scenes: []
    } as any;
    const result = compileNarrative(ast);
    const diag = result.diagnostics.find(d => d.code === 'NARRATIVE_NO_SCENES');
    expect(diag).toBeTruthy();
    expect(diag?.severity).toBe('warning');
  });

  it('should escalate empty narrative diagnostic severity via override', () => {
    const ast = {
      kind: 'NarrativeFile',
      id: 'emptyN2',
      range: range(1,2),
      scenes: []
    } as any;
    const result = compileNarrative(ast, { severityOverrides: { NARRATIVE_NO_SCENES: 'error' } });
    const diag = result.diagnostics.find(d => d.code === 'NARRATIVE_NO_SCENES');
    expect(diag?.severity).toBe('error');
  });
});
