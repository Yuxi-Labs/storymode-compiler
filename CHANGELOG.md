# Changelog

All notable changes to this project will be documented here. This project adheres loosely to [Keep a Changelog](https://keepachangelog.com/) (simplified) while in 0.x.

## [0.3.0] - 2025-10-02
### Added
- Bilingual diagnostic localization (English + Chinese) via `locale` option in `CompileOptions`.
- Public exports: `compilerTranslate`, `compilerResolveLocale`, and `Locale` type for custom usage.
- i18n test coverage ensuring messages appear in both languages.

### Changed
- All internal relative imports now include `.js` extensions for strict Node/Electron ESM compatibility.
- Switched `tsconfig` to `module`/`moduleResolution` = `NodeNext` for proper ESM resolution.
- Updated dependency `@yuxilabs/storymode-core` to `^0.3.0`.

### Fixed
- Resolved runtime deep re-export resolution issues in strict ESM environments (missing extension problem).

### Internal
- Added JSON import attribute (`with { type: 'json' }`) for schema import under NodeNext.
- Added tests validating localization and existing compilation behavior.
 - Project status marked Stable (no longer experimental); future breaking changes will increment the major version.

## [0.1.0] - 2025-10-02
- Initial experimental release with Story/Narrative compilation, metadata normalization, diagnostics, IR schema export, caching, and hooks.

[0.3.0]: https://github.com/Yuxi-Labs/storymode-compiler/releases/tag/v0.3.0
