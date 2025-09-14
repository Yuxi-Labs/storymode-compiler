import { describe, it, expect } from 'vitest';
import { compileStory } from '../compileStory';

function rangeStub() {
  return { start: { line: 1, column: 0, offset: 0 }, end: { line: 1, column: 10, offset: 10 } } as any;
}

describe('compileStory', () => {
  it('should compile minimal StoryFile AST', () => {
    const ast = {
      kind: 'StoryFile',
      id: 'story1',
      range: rangeStub(),
      metadata: { author: 'Alice' },
      files: []
    } as any;
    const result = compileStory(ast);
    expect(result.ir?.id).toBe('story1');
    expect(result.ir?.metadata.author).toBe('Alice');
    expect(result.diagnostics.filter(d=>d.severity==='error').length).toBe(0);
  });

  it('should collapse array metadata with strategy first', () => {
    const ast = {
      kind: 'StoryFile',
      id: 'story2',
      range: rangeStub(),
      metadata: { tags: ['one','two'] },
      files: []
    } as any;
    const result = compileStory(ast, { normalizeMetadata: 'first' });
    expect(result.ir?.metadata.tags).toBe('one');
  });

  it('should return null IR when missing id in strict mode', () => {
    const ast = {
      kind: 'StoryFile',
      id: '',
      range: rangeStub(),
      metadata: {},
      files: []
    } as any;
    const result = compileStory(ast, { strictIds: true });
    expect(result.ir).toBeNull();
    expect(result.diagnostics.some(d=>d.code==='MISSING_STORY_ID')).toBe(true);
  });
});
