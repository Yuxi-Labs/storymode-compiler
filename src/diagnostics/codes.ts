// Mechanical / transform-level diagnostics specific to compiler layer.
// We intentionally re-use some core-style codes where semantics align, but
// avoid redefining codes that core already emits at parse time unless we
// need to escalate severity or context.

export const UNEXPECTED_AST_KIND = 'UNEXPECTED_AST_KIND';
export const MISSING_STORY_ID = 'MISSING_STORY_ID'; // parity with core naming
export const MISSING_NARRATIVE_ID = 'MISSING_NARRATIVE_ID';
export const DUP_SCENE_ID = 'DUP_SCENE_ID';
export const EMPTY_SCENE_ID = 'EMPTY_SCENE_ID';

// Metadata handling diagnostics
export const METADATA_VALUE_COLLAPSED = 'METADATA_VALUE_COLLAPSED'; // array -> string
export const METADATA_KEY_NORMALIZED = 'METADATA_KEY_NORMALIZED';

// Structural narrative diagnostics
export const NARRATIVE_NO_SCENES = 'NARRATIVE_NO_SCENES';
