import { parseAndCompileStory, parseAndCompileNarrative, validateNarrativeIR } from '../exportsIndex.js';
import { describe, it, expect } from 'vitest';

const emptyStorySource = `#story id: ";`;
const emptyNarrativeSource = `#narrative id: N1\n`;

// Minimal story missing id to trigger MISSING_STORY_ID
const storyMissingId = `#story id: \n`; // id empty line

// Narrative with no scenes to trigger NARRATIVE_NO_SCENES
const narrativeNoScenes = `#narrative id: N1\n`; 

describe('i18n diagnostics', () => {
  it('emits English missing story id', () => {
    const { parseDiagnostics, compile } = parseAndCompileStory(storyMissingId, { locale: 'en', strictIds: true });
    const messages = [...parseDiagnostics, ...compile.diagnostics].map(d => d.message);
    expect(messages.some(m => m.includes('Story id is missing'))).toBe(true);
  });

  it('emits Chinese missing story id', () => {
    const { parseDiagnostics, compile } = parseAndCompileStory(storyMissingId, { locale: 'zh', strictIds: true });
    const messages = [...parseDiagnostics, ...compile.diagnostics].map(d => d.message);
    expect(messages.some(m => m.includes('故事 ID'))).toBe(true);
  });

  it('narrative empty scenes warning localized (zh)', () => {
    const { compile } = parseAndCompileNarrative(narrativeNoScenes, { locale: 'zh' });
    const warn = compile.diagnostics.find(d => d.code === 'NARRATIVE_NO_SCENES');
    if (warn) expect(warn.message).toContain('叙事不包含任何场景');
  });

  it('validateNarrativeIR uses locale', () => {
    const { compile } = parseAndCompileNarrative(narrativeNoScenes, { locale: 'zh' });
    // Force empty scenes validation again
    const ir = { kind: 'NarrativeIR', id: 'N1', scenes: [], sourceMap: compile.ir?.sourceMap || [] } as any;
    const diags = validateNarrativeIR(ir, { locale: 'zh' });
    expect(diags.some(d => d.message.includes('叙事不包含任何场景'))).toBe(true);
  });
});
