import { STORYMODE_CORE_VERSION, StoryFile, Diagnostic, DiagnosticSeverity } from '@yuxilabs/storymode-core';
import { StoryIR, NodeSourceMap } from './types/ir.js';
import { CompileResult, CompileOptions } from './types/result.js';
import { UNEXPECTED_AST_KIND, MISSING_STORY_ID, METADATA_VALUE_COLLAPSED, METADATA_KEY_NORMALIZED } from './diagnostics/codes.js';
import { t, resolveLocale } from './i18n/messages.js';

interface BuildContext {
  diagnostics: Diagnostic[];
  options: CompileOptions;
  push(d: Diagnostic): void;
}

function createContext(options: CompileOptions | undefined): BuildContext {
  const diagnostics: Diagnostic[] = [];
  return {
    diagnostics,
    options: options || {},
    push(d) {
      const override = options?.severityOverrides?.[d.code || ''];
      if (override) {
        d.severity = override;
      }
      diagnostics.push(d);
      options?.onDiagnostic?.(d);
    }
  };
}

function normalizeMetadataRecord(
  metadata: Record<string, string | string[]>,
  ctx: BuildContext
): Record<string, string> {
  const strategy = ctx.options.normalizeMetadata ?? 'none';
  const joinDelim = ctx.options.joinDelimiter ?? ',';
  const out: Record<string, string> = {};
  const locale = resolveLocale(ctx.options);
  for (const rawKey of Object.keys(metadata)) {
    const value = metadata[rawKey];
    let key = rawKey;
    // Example key normalization (lowercase) if we later choose to enable — currently just placeholder for potential policy.
    if (key !== rawKey) {
      ctx.push({
        code: METADATA_KEY_NORMALIZED,
        message: t(METADATA_KEY_NORMALIZED, locale, { from: rawKey, to: key }),
        severity: 'info',
        range: metadataRangeFallback()
      });
    }
    if (Array.isArray(value)) {
      switch (strategy) {
        case 'first':
          out[key] = value[0] ?? '';
          ctx.push(infoDiag(METADATA_VALUE_COLLAPSED, t(METADATA_VALUE_COLLAPSED, locale, { strategy: 'first', key })));
          break;
        case 'last':
          out[key] = value[value.length - 1] ?? '';
          ctx.push(infoDiag(METADATA_VALUE_COLLAPSED, t(METADATA_VALUE_COLLAPSED, locale, { strategy: 'last', key })));
          break;
        case 'join':
          out[key] = value.join(joinDelim);
          ctx.push(infoDiag(METADATA_VALUE_COLLAPSED, t(METADATA_VALUE_COLLAPSED, locale, { strategy: 'join', key, delimiter: joinDelim })));
          break;
        case 'none':
        default:
          // Can't assign array to Record<string,string>; choose first but warn.
          out[key] = value[0] ?? '';
          ctx.push(infoDiag(METADATA_VALUE_COLLAPSED, t(METADATA_VALUE_COLLAPSED, locale, { strategy: 'none', key })));
      }
    } else {
      out[key] = value;
    }
  }
  return out;
}

function infoDiag(code: string, message: string): Diagnostic {
  return { code, message, severity: 'info', range: metadataRangeFallback() } as Diagnostic;
}

function metadataRangeFallback() {
  return { start: { line: 0, column: 0, offset: 0 }, end: { line: 0, column: 0, offset: 0 } };
}

export function compileStory(ast: StoryFile, options?: CompileOptions): CompileResult<StoryIR> {
  // cache check
  if (options?.cache?.story && options.cache.story.has(ast as any)) {
    return options.cache.story.get(ast as any)! as CompileResult<StoryIR>;
  }
  options?.hooks?.beforeStory?.(ast, options);
  const start = performance.now();
  const ctx = createContext(options);

  const locale = resolveLocale(options);

  if (ast.kind !== 'StoryFile') {
    ctx.push({
      code: UNEXPECTED_AST_KIND,
      message: t(UNEXPECTED_AST_KIND, locale, { expected: 'StoryFile', actual: (ast as any).kind }),
      severity: 'error',
      range: ast.range
    });
  return finalize<StoryIR>(null, ctx, start, 0);
  }

  if ((options?.strictIds ?? true) && (!ast.id || ast.id.trim() === '')) {
    ctx.push({
      code: MISSING_STORY_ID,
      message: t(MISSING_STORY_ID, locale),
      severity: 'error',
      range: ast.range
    });
  return finalize<StoryIR>(null, ctx, start, 0);
  }

  // Build IR
  const sourceMap: NodeSourceMap[] = [];
  const collectSM = options?.collectSourceMap !== false;
  if (collectSM) {
    sourceMap.push({ kind: 'Story', id: ast.id, range: simplifyRange(ast.range) });
  }

  const normalizedMetadata = normalizeMetadataRecord(ast.metadata || {}, ctx);
  if (collectSM) {
    for (const key of Object.keys(normalizedMetadata)) {
      sourceMap.push({ kind: 'MetadataKey', id: key, range: simplifyRange(ast.range) }); // Placeholder range; core doesn't expose per-key ranges yet.
    }
  }

  const ir: StoryIR = {
    kind: 'StoryIR',
    id: ast.id,
    metadata: normalizedMetadata,
    sourceMap: collectSM ? sourceMap : []
  };

  const nodesCount = 1 + Object.keys(normalizedMetadata).length;
  const result = finalize(ir, ctx, start, nodesCount, {
    Story: 1,
    MetadataKey: Object.keys(normalizedMetadata).length
  }, options);
  options?.hooks?.afterStory?.(result, options);
  if (options?.cache?.story) {
    options.cache.story.set(ast as any, result);
  }
  return result;
}

function finalize<TIR>(
  ir: TIR | null,
  ctx: BuildContext,
  start: number,
  nodes: number,
  kinds?: Record<string, number>,
  options?: CompileOptions
): CompileResult<TIR> {
  const durationMs = performance.now() - start;
  return {
    ir,
    diagnostics: ctx.diagnostics,
    stats: {
      durationMs,
      nodes,
      kinds,
      coreVersion: options?.embedCoreVersion ? STORYMODE_CORE_VERSION : undefined
    }
  };
}

function simplifyRange(r: any) {
  return {
    start: { line: r.start.line, column: r.start.column },
    end: { line: r.end.line, column: r.end.column }
  };
}
