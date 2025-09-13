import { describe, it, expect } from 'vitest';
import { compileStory } from '../compileStory';

describe('compileStory', () => {
  it('should compile minimal StoryFile AST', () => {
    const ast = {
      kind: 'StoryFile',
      id: 'story1',
      metadata: [{ key: 'author', value: 'Alice' }]
    };
    const result = compileStory(ast as any);
    expect(result.ir?.id).toBe('story1');
    expect(result.ir?.metadata.author).toBe('Alice');
    expect(result.diagnostics.length).toBe(0);
  });
});
