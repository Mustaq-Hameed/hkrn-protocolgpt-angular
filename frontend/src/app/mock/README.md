# `@mock` — frontend-only dummy data

This folder is the **single source of all mock/dummy data**. The app runs
completely without a backend by reading from here. It is designed to be deleted
in one shot once the real backend is integrated.

## How the switch works

Every store/service that used to call the backend now branches on one flag:

```ts
if (environment.useMockData) {
  return of(MOCK_DATA).pipe(delay(...));   // ← active now (frontend-only)
}
// TODO(backend): real call, runs when useMockData = false
return this.http.get(`${environment.apiBaseUrl}/...`);
```

`useMockData` is defined per environment in `src/environments/*.ts`:

| Environment | `useMockData` |
| --- | --- |
| `environment.ts` (dev) | `true` |
| `environment.qa.ts` | `true` |
| `environment.uat.ts` | `true` |
| `environment.production.ts` | `false` |

## What's in here

| File | Feeds |
| --- | --- |
| `fixtures.ts` | Projects, Templates, Sections, AI Review queue |
| `dev-session.ts` | Local auth session + tenant (login / SSO bypass) |
| `template-preview.mock.ts` | Template Preview feature |
| `generation.mock.ts` | Auto-generate / Regenerate / SoA agent responses |
| `ai-generation.mock.ts` | Streamed AI panel text + citations |
| `index.ts` | Barrel — import everything via `@mock` |

Import anywhere with the `@mock` alias:

```ts
import { TEMPLATE_FIXTURES, mockAutoGenerate } from '@mock';
```

## Integrating the real backend later (clean removal)

1. Set `useMockData: false` in the target `environment.*.ts` (or remove the flag
   and the `if (environment.useMockData)` branches entirely).
2. Search the codebase for `TODO(backend)` — each marks the real HTTP call to
   re-enable.
3. Point `apiBaseUrl` / `agentBaseUrl` / `keycloak*` in the env file at the real
   services.
4. Delete this `mock/` folder and the `@mock` aliases in `tsconfig.json`.

No other UI code needs to change — the component/store contracts are identical
in mock and real modes.
