# ProtocolGPT — Agent Context
Read before anything else in every session.

Project: hkrn-protocolgpt-angular
Stack: Angular 21.1.x | Standalone Components | Signals | NgRx SignalStore | SCSS BEM | TypeScript strict
Regulatory: 21 CFR Part 11 · GDPR · ICH E6(R3)

Architecture file: `.claude/ARCH.md` — read this for folder structure, naming rules, design tokens, and all coding standards.
Story template: `.claude/STORY_TEMPLATE.md`
Active stories: `.claude/stories/`

Hard rules (never break):
- OnPush change detection on every component
- Standalone components only, no NgModules
- input()/output() signal APIs, not @Input()/@Output() decorators
- inject() function, not constructor injection
- Signals for UI state, RxJS for HTTP/SSE/async only
- Tokens in memory only — never localStorage or sessionStorage
- No `any` type — strict TypeScript throughout
- BEM CSS with pgpt- prefix on all component selectors
- Story MD file created BEFORE any code generation
- Every component and service gets a .spec.ts test file
