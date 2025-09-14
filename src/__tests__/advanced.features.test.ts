import { describe, it, expect } from 'vitest';
import { compileStory } from '../compileStory';
import { compileNarrative } from '../compileNarrative';
import { createCompilerCache, parseAndCompileStory, parseAndCompileNarrative, IR_SCHEMA, CompileOptions } from '../exportsIndex';

function rangeStub(startLine = 1, endLine = 1) {
  return { start: { line: startLine, column: 0, offset: 0 }, end: { line: endLine, column: 10, offset: 10 } } as any;
}

describe('advanced compiler features', () => {
  it('adds MetadataKey entries to sourceMap', () => {
    const ast = { kind: 'StoryFile', id: 's1', range: rangeStub(), metadata: { a: '1', b: '2' }, files: [] } as any;
    const result = compileStory(ast, { collectSourceMap: true });
    const kinds = result.ir?.sourceMap.map(m => m.kind);
    expect(kinds).toContain('MetadataKey');
    expect(kinds?.filter(k=>k==='MetadataKey').length).toBe(2);
  });

  it('applies severity overrides', () => {
    const ast = { kind: 'StoryFile', id: 's2', range: rangeStub(), metadata: { tags: ['x','y'] }, files: [] } as any;
    const result = compileStory(ast, { normalizeMetadata: 'first', severityOverrides: { METADATA_VALUE_COLLAPSED: 'warning' } });
    const diag = result.diagnostics.find(d=>d.code==='METADATA_VALUE_COLLAPSED');
    expect(diag?.severity).toBe('warning');
  });

  it('runs before/after hooks (story)', () => {
    const ast = { kind: 'StoryFile', id: 'hookStory', range: rangeStub(), metadata: {}, files: [] } as any;
    const events: string[] = [];
    compileStory(ast, { hooks: { beforeStory: ()=>events.push('before'), afterStory: ()=>events.push('after') } });
    expect(events).toEqual(['before','after']);
  });

  it('runs before/after hooks (narrative)', () => {
    const ast = { kind: 'NarrativeFile', id: 'hookNarr', range: rangeStub(), scenes: [{ kind: 'Scene', id: 'A', range: rangeStub(), metadata: {} }] } as any;
    const events: string[] = [];
    compileNarrative(ast, { hooks: { beforeNarrative: ()=>events.push('beforeN'), afterNarrative: ()=>events.push('afterN') } });
    expect(events).toEqual(['beforeN','afterN']);
  });

  it('caches repeated compileStory calls with same AST', () => {
    const ast = { kind: 'StoryFile', id: 'cacheStory', range: rangeStub(), metadata: {}, files: [] } as any;
    const cache = createCompilerCache();
    const first = compileStory(ast, { cache });
    const second = compileStory(ast, { cache });
    expect(second).toBe(first); // object identity indicates cached reuse
  });

  it('parseAndCompileStory combines parse + compile', () => {
    const source = 'story MyS';
    const { parseDiagnostics, compile } = parseAndCompileStory(source, { embedCoreVersion: true });
    expect(Array.isArray(parseDiagnostics)).toBe(true);
    if (compile.ir) {
      expect(compile.ir.kind).toBe('StoryIR');
    }
  });

  it('parseAndCompileNarrative combines parse + compile', () => {
    const source = 'narrative MyN\nscene Intro';
    const { parseDiagnostics, compile } = parseAndCompileNarrative(source, {});
    expect(Array.isArray(parseDiagnostics)).toBe(true);
    if (compile.ir) {
      expect(compile.ir.kind).toBe('NarrativeIR');
    }
  });

  it('exposes IR schema', () => {
    expect(IR_SCHEMA.definitions?.StoryIR).toBeTruthy();
  });
});
