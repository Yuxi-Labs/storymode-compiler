import { Diagnostic } from '@yuxilabs/storymode-core';

export interface CompileResult<T> {
  ir: T | null;
  diagnostics: Diagnostic[];
  stats: { durationMs: number; nodes: number };
}
