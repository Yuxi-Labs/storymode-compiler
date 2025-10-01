import { parseStory, parseNarrative, StoryFile, NarrativeFile } from '@yuxilabs/storymode-core';
import { compileStory } from '../compileStory.js';
import { compileNarrative } from '../compileNarrative.js';
import { CompileOptions, CompileResult } from '../types/result.js';
import { StoryIR, NarrativeIR } from '../types/ir.js';

export function parseAndCompileStory(source: string, options?: CompileOptions): { parseDiagnostics: any[]; compile: CompileResult<StoryIR> } {
  const parse = parseStory(source);
  const ast = parse.ast as StoryFile | undefined;
  const compile = ast ? compileStory(ast, options) : { ir: null, diagnostics: parse.diagnostics, stats: { durationMs: 0, nodes: 0 } } as CompileResult<StoryIR>;
  return { parseDiagnostics: parse.diagnostics, compile };
}

export function parseAndCompileNarrative(source: string, options?: CompileOptions): { parseDiagnostics: any[]; compile: CompileResult<NarrativeIR> } {
  const parse = parseNarrative(source);
  const ast = parse.ast as NarrativeFile | undefined;
  const compile = ast ? compileNarrative(ast, options) : { ir: null, diagnostics: parse.diagnostics, stats: { durationMs: 0, nodes: 0 } } as CompileResult<NarrativeIR>;
  return { parseDiagnostics: parse.diagnostics, compile };
}
