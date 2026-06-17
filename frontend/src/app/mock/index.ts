// =============================================================================
// @mock — single home for all dummy/mock data used while running frontend-only.
//
// Everything the UI needs to run WITHOUT a backend lives under this folder.
// Each store/service reads its data from here, gated behind
// `environment.useMockData`. When the backend is ready, flip that flag to false
// (or remove the mock branch) and delete this folder — see README.md.
// =============================================================================

export * from './fixtures';
export * from './dev-session';
export * from './template-preview.mock';
export * from './generation.mock';
export * from './ai-generation.mock';
export * from './mock-backend.interceptor';
