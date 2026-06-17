# ProtocolGPT (Kari Platform)

AI-powered clinical trial **protocol authoring** platform — generate, edit and
export ICH-structured study protocols with AI assistance grounded in comparable
historical trials.

> Regulatory scope: **21 CFR Part 11 · GDPR · ICH E6(R3)**

## Repository structure

Frontend-only repository (the FastAPI backend has been removed; the UI runs on
mock data — see below).

| Path        | Stack | Description |
|-------------|-------|-------------|
| [`frontend/`](frontend/) | Angular 21 | Single-page authoring UI — standalone components, signals, NgRx SignalStore, OnPush, SCSS BEM, strict TypeScript |

## Frontend — Angular 21 SPA

```bash
cd frontend
npm install
npm start            # ng serve → http://localhost:4200
```

Useful scripts (run from `frontend/`):

| Command | Purpose |
|---------|---------|
| `npm start` | Dev server (`ng serve`) |
| `npm run build` | Production build |
| `npm test` | Unit tests (Karma/Jasmine) |
| `npm run lint` | ESLint |

## Running without a backend (mock data)

The app runs **entirely on mock/dummy data** — no backend required. Every store
and service reads from a single folder, [`frontend/src/app/mock/`](frontend/src/app/mock/),
gated behind the `useMockData` flag in `src/environments/*.ts` (`true` for
dev/qa/uat). The original HTTP calls remain as a dormant integration seam,
marked with `TODO(backend)`.

To integrate a real backend later: flip `useMockData` to `false`, point
`apiBaseUrl` at the service, re-enable the `TODO(backend)` calls, and delete the
`mock/` folder. See [`frontend/src/app/mock/README.md`](frontend/src/app/mock/README.md).

## Notes

- `node_modules/`, `dist/` and all `.env` files are git-ignored (see the root
  `.gitignore` and `frontend/.gitignore`).
