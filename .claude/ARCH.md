# ARCH.md — ProtocolGPT Angular Frontend
## Project Foundation Document · v1.0 · June 2026
> **Purpose:** This is the single source of truth for every AI agent, developer, and code generation tool working on this project.
> Read this file before writing any code, creating any component, or making any architectural decision.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Project Name** | ProtocolGPT |
| **Repo Name** | `hkrn-protocolgpt-angular` |
| **Platform** | Kari Platform (KARITHERA) |
| **Angular Version** | 21.1.x |
| **Component Strategy** | Standalone Components + Signals (no NgModules) |
| **State Strategy** | NgRx SignalStore |
| **Regulatory Scope** | 21 CFR Part 11 · GDPR · ICH E6(R3) |
| **Classification** | Confidential — Internal |

---

## 2. Tech Stack

### 2.1 Core Framework
| Layer | Technology | Version | Notes |
|---|---|---|---|
| Framework | Angular | 21.1.x | Standalone components only, no NgModules |
| Language | TypeScript | 5.5.x | Strict mode ON (`"strict": true`) |
| State | NgRx SignalStore | 18.x | Feature-level stores, no global NgRx store |
| Reactivity | Angular Signals | Built-in | `signal()`, `computed()`, `effect()` for all UI state |
| Styling | SCSS | — | BEM methodology, CSS custom properties for theming |
| HTTP | Angular HttpClient | Built-in | Functional interceptors, typed responses |
| Routing | Angular Router | Built-in | Lazy-loaded feature routes, functional guards |
| Forms | Angular Reactive Forms | Built-in | Strongly typed `FormGroup<T>` |
| Change Detection | OnPush | — | **Mandatory on every component** |
| SSE Streaming | Fetch API + ReadableStream | Native | AbortController for cleanup |

### 2.2 UI & Component Libraries
| Library | Version | Purpose |
|---|---|---|
| Angular CDK | 21.x | Virtual scroll (SoA grid), overlay, focus trap (e-sig modal), a11y |
| ProseMirror | 1.x | Rich text editor for protocol sections (lazy-loaded) |
| date-fns | 3.x | Date formatting, relative times |

### 2.3 Build & Tooling
| Tool | Version | Notes |
|---|---|---|
| Angular CLI | 21.x | `ng build`, `ng generate` |
| Native Federation | 18.x | Module federation for micro-frontend shell |
| Karma + Jasmine | Latest | Unit tests (`ng test`) |
| Playwright | 1.x | E2E tests |
| axe-core | 4.x | Accessibility CI gate — no Critical/High a11y findings allowed |
| ESLint + Angular ESLint | Latest | Strict linting rules |
| Prettier | 3.x | Code formatting |
| Husky + lint-staged | Latest | Pre-commit hooks |

### 2.4 Backend Integration
| Service | Protocol | Notes |
|---|---|---|
| .NET 8 Web API | REST / JSON | All authoring, project, template, approval APIs |
| Python FastAPI Agent | REST + SSE | AI generation streaming endpoint |
| Keycloak 24 | OIDC | Auth — token stored in-memory only (never localStorage) |
| Azure AI Search | REST | Search queries via backend proxy |
| Azure Service Bus | (via backend) | AI generation job status via SSE |

---

## 3. Design System — KARITHERA Extended for ProtocolGPT

### 3.1 Color Tokens
```scss
// Base palette (from KARITHERA)
--color-navy:          #0f2545;   // Primary brand — nav, headers
--color-blue:          #2563eb;   // Interactive — links, focus rings
--color-teal:          #0d9488;   // Clinical/scientific accent
--color-slate:         #64748b;   // Muted text, secondary info

// Protocol Status Colors
--status-draft:        #64748b;
--status-draft-bg:     #f1f5f9;
--status-review:       #d97706;   // Amber — in review / warning
--status-review-bg:    #fef3c7;
--status-approved:     #16a34a;   // Green — approved / signed
--status-approved-bg:  #dcfce7;
--status-revoked:      #dc2626;   // Red — revoked / error
--status-revoked-bg:   #fee2e2;
--status-locked:       #7c3aed;   // Purple — section locked
--status-locked-bg:    #ede9fe;
--status-generating:   #0284c7;   // Sky — AI generating
--status-generating-bg:#e0f2fe;

// AI Layer
--ai-accent:           #0ea5e9;
--ai-accent-bg:        #f0f9ff;
--ai-citation:         #7c3aed;
--ai-confidence-high:  #16a34a;
--ai-confidence-med:   #d97706;
--ai-confidence-low:   #dc2626;

// Cousin Disease Axis
--axis-genetic:        #7c3aed;
--axis-anatomical:     #0d9488;
--axis-mechanism:      #2563eb;
--axis-drug-class:     #d97706;
--axis-endpoint:       #16a34a;
--axis-regulatory:     #dc2626;
--axis-demographic:    #64748b;

// 21 CFR Part 11 Compliance
--part11-border:       #0f2545;
--part11-bg:           #f8fafc;
--part11-signature:    #0f2545;
```

### 3.2 Typography
```scss
// Font families
--font-sans:   'Inter', system-ui, sans-serif;           // Primary UI
--font-serif:  'Georgia', serif;                          // Long-form protocol text
--font-mono:   'JetBrains Mono', 'Fira Code', monospace; // Version IDs, hashes, citations

// Type scale
--text-xs:    0.75rem;   // 12px — labels, captions
--text-sm:    0.875rem;  // 14px — body small, form help
--text-base:  1rem;      // 16px — body default
--text-lg:    1.125rem;  // 18px — section titles
--text-xl:    1.25rem;   // 20px — page headings
--text-2xl:   1.5rem;    // 24px — major headings
--text-3xl:   1.875rem;  // 30px — hero titles
```

### 3.3 Spacing
```scss
--space-1: 4px;   --space-2: 8px;   --space-3: 12px;
--space-4: 16px;  --space-5: 20px;  --space-6: 24px;
--space-8: 32px;  --space-10: 40px; --space-12: 48px;
--space-16: 64px;
```

### 3.4 Layout Constants
```scss
--section-max-width:  900px;
--sidebar-nav-width:  280px;
--citation-panel-w:   340px;
--topnav-height:      64px;
--soa-cell-min-w:     80px;
--soa-header-h:       48px;
--border-radius-sm:   4px;
--border-radius-md:   8px;
--border-radius-lg:   12px;
```

---

## 4. Folder Structure

```
hkrn-protocolgpt-angular/
├── .claude/                                  ← AI agent context files
│   ├── ARCH.md                               ← THIS FILE (root copy lives here)
│   └── stories/                              ← User story MD files (one per story)
│       ├── US-01.1.1_keycloak-realm-provisioning.md
│       ├── US-03.3.1_dynamic-section-render.md
│       └── ...
│
├── src/
│   ├── main.ts                               ← Bootstrap + native federation init
│   ├── styles.scss                           ← Global styles import
│   ├── environments/
│   │   ├── environment.ts                    ← DEV: localhost:8001
│   │   ├── environment.qa.ts
│   │   ├── environment.uat.ts
│   │   └── environment.production.ts
│   │
│   └── app/
│       ├── app.ts                            ← Root component (RouterOutlet only)
│       ├── app.config.ts                     ← ApplicationConfig: router, HTTP, auth
│       ├── app.routes.ts                     ← Feature-level lazy routes
│       │
│       ├── core/                             ← Singleton services, guards, interceptors
│       │   ├── guards/
│       │   │   ├── auth.guard.ts
│       │   │   ├── role.guard.ts
│       │   │   └── part11.guard.ts
│       │   ├── interceptors/
│       │   │   ├── auth.interceptor.ts
│       │   │   ├── tenant.interceptor.ts
│       │   │   ├── audit.interceptor.ts
│       │   │   └── error.interceptor.ts
│       │   ├── services/
│       │   │   ├── auth.service.ts
│       │   │   ├── tenant.service.ts
│       │   │   └── notification.service.ts
│       │   └── models/
│       │       ├── user.model.ts
│       │       ├── tenant.model.ts
│       │       └── api-response.model.ts
│       │
│       ├── shared/                           ← Reusable components/directives/pipes
│       │   ├── components/
│       │   │   ├── page-header/
│       │   │   ├── status-badge/
│       │   │   ├── lock-indicator/
│       │   │   ├── compliance-ribbon/
│       │   │   ├── citation-chip/
│       │   │   ├── ai-confidence-bar/
│       │   │   ├── e-signature-modal/
│       │   │   ├── version-history-panel/
│       │   │   ├── empty-state/
│       │   │   ├── skeleton-loader/
│       │   │   └── notification-bell/
│       │   ├── directives/
│       │   │   ├── permission.directive.ts
│       │   │   ├── autosave.directive.ts
│       │   │   └── audit-click.directive.ts
│       │   └── pipes/
│       │       ├── section-status.pipe.ts
│       │       ├── confidence-label.pipe.ts
│       │       └── relative-date.pipe.ts
│       │
│       ├── features/                         ← Feature modules (all lazy-loaded)
│       │   ├── auth/
│       │   │   ├── auth.routes.ts
│       │   │   └── pages/
│       │   │       ├── login.page.ts
│       │   │       ├── mfa-prompt.page.ts
│       │   │       └── sso-callback.page.ts
│       │   │
│       │   ├── dashboard/
│       │   │   └── dashboard.page.ts
│       │   │
│       │   ├── projects/
│       │   │   ├── projects.routes.ts
│       │   │   └── pages/
│       │   │       ├── project-list.page.ts
│       │   │       └── project-create.page.ts
│       │   │
│       │   ├── authoring/                    ← EPIC-03: Core section editor
│       │   │   ├── authoring.routes.ts
│       │   │   ├── pages/
│       │   │   │   ├── protocol-editor.page.ts
│       │   │   │   └── section-view.page.ts
│       │   │   ├── components/
│       │   │   │   ├── section-nav/
│       │   │   │   ├── section-editor/
│       │   │   │   │   ├── field-renderer/
│       │   │   │   │   ├── rich-text-editor/
│       │   │   │   │   └── soa-section-embed/
│       │   │   │   ├── ai-suggestion-panel/
│       │   │   │   ├── version-timeline/
│       │   │   │   └── critique-panel/
│       │   │   ├── services/
│       │   │   │   ├── section.service.ts
│       │   │   │   ├── autosave.service.ts
│       │   │   │   └── lock.service.ts
│       │   │   └── stores/
│       │   │       └── authoring.store.ts
│       │   │
│       │   ├── ai-generation/                ← EPIC-04: AI generation + citations
│       │   │   ├── components/
│       │   │   │   ├── generate-button/
│       │   │   │   ├── generation-stream-panel/
│       │   │   │   ├── citation-sidebar/
│       │   │   │   ├── confidence-gauge/
│       │   │   │   ├── critique-reviewer-panel/
│       │   │   │   └── guardrail-warning/
│       │   │   ├── services/
│       │   │   │   └── ai-generation.service.ts
│       │   │   └── stores/
│       │   │       └── ai-generation.store.ts
│       │   │
│       │   ├── collaboration/                ← EPIC-05: Review, approval, e-sig
│       │   │   ├── components/
│       │   │   │   ├── review-round-panel/
│       │   │   │   ├── critique-item/
│       │   │   │   ├── e-signature-modal/
│       │   │   │   ├── approval-chain-display/
│       │   │   │   └── section-lock-banner/
│       │   │   └── services/
│       │   │       └── approval.service.ts
│       │   │
│       │   ├── soa/                          ← EPIC-08: Schedule of Activities
│       │   │   ├── soa.routes.ts
│       │   │   ├── components/
│       │   │   │   ├── soa-grid/
│       │   │   │   │   ├── soa-header-row/
│       │   │   │   │   ├── soa-activity-row/
│       │   │   │   │   └── soa-cell/
│       │   │   │   ├── soa-footnote-panel/
│       │   │   │   ├── visit-burden-summary/
│       │   │   │   └── soa-ai-suggest/
│       │   │   └── services/
│       │   │       └── soa.service.ts
│       │   │
│       │   ├── search/                       ← EPIC-07: Search + cousin-disease finder
│       │   │   └── search.page.ts
│       │   │
│       │   ├── audit/                        ← EPIC-09: Audit log viewer
│       │   │   └── audit.page.ts
│       │   │
│       │   ├── templates/                    ← EPIC-02: Template library
│       │   │   ├── templates.routes.ts
│       │   │   └── pages/
│       │   │       ├── template-list.page.ts
│       │   │       └── template-editor.page.ts
│       │   │
│       │   ├── corpus/                       ← EPIC-06: Corpus admin (platform_admin only)
│       │   │   └── corpus.routes.ts
│       │   │
│       │   ├── notifications/                ← EPIC-10: Notification preferences
│       │   │   └── notifications.page.ts
│       │   │
│       │   └── admin/                        ← EPIC-11: Tenant + platform admin
│       │       └── admin.routes.ts
│       │
│       └── stores/                           ← Global SignalStores
│           ├── project.store.ts
│           ├── section-lock.store.ts
│           ├── ai-generation.store.ts
│           └── notification.store.ts
│
├── .claude/
│   ├── ARCH.md                               ← Root copy of this file
│   └── stories/                              ← Auto-generated story MD files
│
├── angular.json
├── package.json
├── tsconfig.json
└── tsconfig.app.json
```

---

## 5. Naming Conventions

### 5.1 File Naming
| Artifact | Pattern | Example |
|---|---|---|
| Page component | `{name}.page.ts` | `protocol-editor.page.ts` |
| Reusable component | `{name}.component.ts` | `lock-indicator.component.ts` |
| Feature store | `{name}.store.ts` | `authoring.store.ts` |
| Service | `{name}.service.ts` | `section.service.ts` |
| Guard (functional) | `{name}.guard.ts` | `role.guard.ts` |
| Interceptor (functional) | `{name}.interceptor.ts` | `auth.interceptor.ts` |
| Directive | `{name}.directive.ts` | `permission.directive.ts` |
| Pipe | `{name}.pipe.ts` | `section-status.pipe.ts` |
| Model / Interface | `{name}.model.ts` | `user.model.ts` |
| Route config | `{feature}.routes.ts` | `authoring.routes.ts` |
| Test file | `{name}.spec.ts` | `section.service.spec.ts` |
| Story MD file | `{US-ID}_{kebab-title}.md` | `US-03.3.1_dynamic-section-render.md` |

### 5.2 Class & Selector Naming
| Artifact | Pattern | Example |
|---|---|---|
| Component class | `PascalCase` + suffix | `SectionEditorComponent` |
| Component selector | `pgpt-{kebab}` | `pgpt-section-editor` |
| Page selector | `pgpt-{name}-page` | `pgpt-protocol-editor-page` |
| Store class | `PascalCase` + `Store` | `AuthoringStore` |
| Service class | `PascalCase` + `Service` | `SectionService` |
| Guard function | `camelCase` + `Guard` | `roleGuard` |
| Directive selector | `[appPascalCase]` | `[appPermission]` |
| Pipe name | `camelCase` | `sectionStatus` |

### 5.3 CSS / SCSS Naming (BEM)
```scss
// Block
.pgpt-section-editor { }

// Element
.pgpt-section-editor__header { }
.pgpt-section-editor__content { }
.pgpt-section-editor__actions { }

// Modifier
.pgpt-section-editor--locked { }
.pgpt-section-editor--generating { }

// Shared utility prefix
.pgpt-status--draft { }
.pgpt-status--approved { }
```

### 5.4 Signal & Store Naming
```typescript
// Signals — camelCase, no suffix
const isDirty = signal(false);
const activeSection = signal<Section | null>(null);

// Computed — camelCase, descriptive
const complianceStatus = computed(() => deriveStatus(activeSection()));

// Store state properties — camelCase
withState({ streamText: '', citations: [], confidence: null })

// Store methods — verb + noun
withMethods({ startGeneration(), acceptGeneration(), clearJob() })
```

### 5.5 User Story MD File Naming
```
.claude/stories/{EPIC-ID}_{US-ID}_{kebab-title}.md

Examples:
  EPIC03_US-03.1.1_project-create-wizard.md
  EPIC04_US-04.1.1_ai-generation-job-lifecycle.md
  EPIC05_US-05.3.1_esignature-approval.md
```

---

## 6. Architectural Rules

### 6.1 Non-Negotiable Rules
1. **OnPush everywhere.** Every component MUST use `ChangeDetectionStrategy.OnPush`.
2. **Standalone only.** No NgModules. Every component, directive, and pipe is standalone.
3. **Signals for UI state.** No `BehaviorSubject` for component-local state — use `signal()`.
4. **RxJS for async only.** HTTP calls, SSE streams, debounce, timers = RxJS. UI state = Signals.
5. **Token storage.** Auth tokens stored in-memory only. Never `localStorage`, never `sessionStorage`.
6. **Lazy loading.** Every feature route is lazy-loaded. No eager feature imports in `app.config.ts`.
7. **Typed forms.** Always use `FormGroup<{field: FormControl<T>}>` — no untyped forms.
8. **Functional guards & interceptors.** No class-based guards or interceptors.

### 6.2 Component Rules
- One component per file.
- Component file contains: class only. Template in `.html` file. Styles in `.scss` file.
- Inputs via `input()` signal (not `@Input()`).
- Outputs via `output()` (not `@Output()`).
- Inject via `inject()` function (not constructor injection).

### 6.3 Accessibility Rules (WCAG 2.2 AA — Mandatory)
- All interactive elements have visible focus ring (2px `var(--color-blue)` outline).
- All status changes announced via `aria-live="polite"` regions.
- Form errors use `aria-invalid` + `aria-describedby` pointing to error element.
- Modals: `role="dialog"`, `aria-modal="true"`, CDK focus trap.
- SoA grid: `role="grid"`, `role="row"`, `role="gridcell"`.
- No Critical or High findings from axe-core in CI (blocks merge).

### 6.4 Performance Rules
- No `Default` change detection — OnPush mandatory.
- SoA grid uses CDK virtual scrolling (rows and columns).
- Rich text editor (ProseMirror) is lazy-imported only when edit lock is acquired.
- AI token stream DOM updates throttled to max 10 renders/second.
- Bundle budgets: Initial 500kB warning / 1MB error. Per-component style 20kB warning.

### 6.5 Security Rules (21 CFR Part 11)
- `part11.guard.ts` on all approval routes — verifies MFA session active.
- E-signature modal requires password re-entry via separate API call before approval POST.
- `auditInterceptor` attaches `X-Correlation-Id` and `X-Client-Timestamp` on every mutating call.
- PII (name, email) never logged client-side.
- IP address shown in e-signature modal is server-resolved, never client-provided.

---

## 7. User Roles & Route Access

| Role | Routes | Can Edit | Can AI Generate | Can Approve |
|---|---|---|---|---|
| `medical_writer` | Projects, Authoring, Search | Full | Yes | No |
| `regulatory_affairs` | Projects, Authoring, Search, Audit | Full | Yes | Yes |
| `clinical_ops` | Projects, SoA | SoA only | No | No |
| `sponsor_pi` | Projects (read), Search | Read-only | No | No |
| `biostatistician` | Projects (read), SoA | Read-only | No | No |
| `tenant_admin` | All + Admin | Full | Yes | Yes |
| `platform_admin` | All + Platform Admin | Full | Yes | Yes |

---

## 8. API Integration Patterns

### 8.1 Environment Config
```typescript
// environment.ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8001/api/v1',
  agentBaseUrl: 'http://localhost:8002/api/v1',
  keycloakUrl: 'http://localhost:8080',
  keycloakRealm: 'protocolgpt-dev',
  keycloakClientId: 'protocolgpt-angular'
};
```

### 8.2 HTTP Request Pattern
```typescript
// All API calls: typed response, error handled by error.interceptor.ts
this.http.get<ApiResponse<Section[]>>(`${env.apiBaseUrl}/projects/${id}/sections`)
  .pipe(map(r => r.data))
```

### 8.3 SSE Streaming Pattern (AI Generation)
```typescript
// Reuse same Fetch + ReadableStream + AbortController pattern as KARI chat
const controller = new AbortController();
const response = await fetch(`${env.agentBaseUrl}/protocol/generate/${sectionId}`, {
  method: 'POST',
  signal: controller.signal,
  headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(params)
});
// Parse SSE events: status | token_chunk | citation | guardrail_warning | final_result
```

---

## 9. Implementation Roadmap Reference

| Phase | Sprints | EPICs | Exit Criteria |
|---|---|---|---|
| **R1 Foundation** | 1–4 (8 weeks) | EPIC-01, 02, 06, 12 | Login, template define, corpus ingest, AI Search view |
| **R2 Authoring Core** | 5–10 (12 weeks) | EPIC-03, 05, 07, 10, 11 | Complete manual protocol authoring with collab |
| **R3 AI & Compliance** | 11–14 (8 weeks) | EPIC-04, 08, 09, 12 | AI generation, SoA, 21 CFR Part 11, DOCX/PDF |
| **R4 Polish** | 13–14 | — | WCAG 2.2 AA audit, Part 11 validation evidence |

---

## 10. Story MD File Template

> Every user story implementation MUST create a file at `.claude/stories/{EPIC-ID}_{US-ID}_{title}.md`
> following this exact template. The file is created BEFORE code generation and updated AFTER.

```markdown
# {US-ID}: {Story Title}
**EPIC:** {EPIC-ID} — {EPIC Name}
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** {FR-XXX-XX}
**Story Points:** {N}
**Sprint:** {N}

## Acceptance Criteria
- [ ] {criterion 1}
- [ ] {criterion 2}
- [ ] {criterion n}

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `src/app/features/.../xxx.component.ts` | Component | Created |
| `src/app/features/.../xxx.service.ts` | Service | Modified |

## Implementation Notes
{Brief description of approach taken}

## API Contracts
- **GET** `/api/v1/...` → `{ResponseType}`
- **POST** `/api/v1/...` → `{ResponseType}`

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | {description} | High/Med/Low | Open/Fixed |

## Review Log
| Date | Action | Result |
|---|---|---|
| YYYY-MM-DD | Initial implementation | — |
| YYYY-MM-DD | Code review | {findings} |
| YYYY-MM-DD | Bug fixes | {fixes applied} |
| YYYY-MM-DD | Final review | Pass / Fail |
```

---

## 11. Git Branch Strategy

```
main           ← production-ready, protected
develop        ← integration branch
feature/*      ← feature/EPIC03-US03.1.1-project-create-wizard
bugfix/*       ← bugfix/EPIC03-US03.3.2-autosave-lock-race
release/*      ← release/1.0.0
hotfix/*       ← hotfix/EPIC05-esig-modal-focus-trap
```

Branch name format: `{type}/{EPIC-ID}-{US-ID}-{kebab-description}`

---

## 12. Change Log

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 2026-06-09 | Solution Architecture | Initial creation from BRD v2.0 + Angular Architecture Blueprint v1.0 |
