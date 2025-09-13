# @yuxilabs/storymode-compiler

Compiler layer for StoryMode AST → IR.

## Features
- Transforms StoryMode ASTs (`StoryFile`, `NarrativeFile`) into IR objects
- Produces source maps and diagnostics for mechanical transform issues
- No semantic validation or runtime code generation (v0.1.0)

## Usage
```ts
import { compileStory, compileNarrative } from '@yuxilabs/storymode-compiler';
```

## API
See `src/types/ir.ts` and `src/types/result.ts` for IR and result types.
