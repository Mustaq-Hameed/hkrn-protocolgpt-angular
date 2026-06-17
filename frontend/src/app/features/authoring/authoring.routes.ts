import { Routes } from '@angular/router';

/** Protocol Studio (PROJECT_SPEC: /protocol-studio → features/authoring). */
export const AUTHORING_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/protocol-editor.page').then((m) => m.ProtocolEditorPage),
    title: 'Protocol Studio · ProtocolGPT',
  },
  {
    // Literal `preview` must precede `:projectId` so it isn't captured as an id.
    path: 'preview',
    loadComponent: () =>
      import('./pages/protocol-preview.page').then((m) => m.ProtocolPreviewPage),
    title: 'Protocol Preview · ProtocolGPT',
  },
  {
    path: ':projectId/preview',
    loadComponent: () =>
      import('./pages/protocol-preview.page').then((m) => m.ProtocolPreviewPage),
    title: 'Protocol Preview · ProtocolGPT',
  },
  {
    path: ':projectId',
    loadComponent: () =>
      import('./pages/protocol-editor.page').then((m) => m.ProtocolEditorPage),
    title: 'Protocol Studio · ProtocolGPT',
  },
];
