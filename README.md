# ProtocolGPT (Kari Platform)

AI-powered clinical trial **protocol authoring** platform — generate, edit and
export ICH-structured study protocols with AI assistance grounded in comparable
historical trials.

> Regulatory scope: **21 CFR Part 11 · GDPR · ICH E6(R3)**

## Repository structure

This is a monorepo with two independent applications:

| Path        | Stack | Description |
|-------------|-------|-------------|
| [`frontend/`](frontend/) | Angular 21 | Single-page authoring UI — standalone components, signals, NgRx SignalStore, OnPush, SCSS BEM, strict TypeScript |
| [`backend/`](backend/)   | Python FastAPI | API service — retrieval (FAISS), drafting, recommendations and Schedule-of-Activities generation |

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

The frontend calls the backend API at `http://localhost:8001/api/v1`.

## Backend — FastAPI (Python 3.11)

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1        # Windows PowerShell  (bash: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn backend.main:app --host 127.0.0.1 --port 8001
```

API docs (dev): `http://localhost:8001/docs`

### Configuration & secrets

Backend configuration lives in `backend/.env` (git-ignored — never commit it).
The Claude API key is fetched at runtime from **Azure Key Vault**
(`hkrn-ai-ml-keyvault`, secret `prod-claude-api-key`) via `DefaultAzureCredential`,
so run `az login` first.

To bypass Key Vault for local development, set in `backend/.env`:

```env
SKIP_KEYVAULT=true
ANTHROPIC_API_KEY=sk-ant-...
```

Embeddings run locally (HuggingFace `all-MiniLM-L6-v2` + `faiss-cpu`) — no API key required.

## Notes

- `node_modules/`, `dist/`, virtualenvs, logs and all `.env` files are git-ignored
  (see the root `.gitignore` and `frontend/.gitignore`).
- The reference protocol corpus ships under `backend/data/`.
