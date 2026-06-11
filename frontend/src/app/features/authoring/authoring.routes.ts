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
    path: ':projectId',
    loadComponent: () =>
      import('./pages/protocol-editor.page').then((m) => m.ProtocolEditorPage),
    title: 'Protocol Studio · ProtocolGPT',
  },
];
