import { Diagnostic } from '@yuxilabs/storymode-core';

export interface CompileStatsBreakdown {
  nodes: number; // total logical nodes counted
  kinds?: Record<string, number>; // optional counts per kind (e.g., Scene, MetadataKey)
  durationMs: number; // wall clock transform time
  coreVersion?: string; // version of storymode-core captured if requested
}

export interface CompileResult<T> {
  ir: T | null;
  diagnostics: Diagnostic[];
  stats: CompileStatsBreakdown;
}

export interface CompileOptions {
  collectSourceMap?: boolean; // default true
  normalizeMetadata?: 'none' | 'first' | 'last' | 'join'; // how to reduce string | string[] values
  joinDelimiter?: string; // default ',' when normalizeMetadata === 'join'
  embedCoreVersion?: boolean; // include core version in stats
  onDiagnostic?: (d: Diagnostic) => void; // callback streaming diagnostics
  strictIds?: boolean; // if true, treat missing/empty ids as fatal (ir becomes null)
  severityOverrides?: Record<string, 'error' | 'warning' | 'info'>; // adjust severity per diagnostic code
  locale?: 'en' | 'zh'; // language for diagnostic messages (default 'en')
  hooks?: {
    beforeStory?(ast: any, options: CompileOptions): void;
    afterStory?(result: CompileResult<any>, options: CompileOptions): void;
    beforeNarrative?(ast: any, options: CompileOptions): void;
    afterNarrative?(result: CompileResult<any>, options: CompileOptions): void;
  };
  cache?: CompilerCache; // optional caching object
}

export interface CompilerCache {
  story: WeakMap<object, CompileResult<any>>;
  narrative: WeakMap<object, CompileResult<any>>;
}

export function createCompilerCache(): CompilerCache {
  return { story: new WeakMap(), narrative: new WeakMap() };
}

