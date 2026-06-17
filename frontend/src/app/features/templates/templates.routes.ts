import { Routes } from '@angular/router';

export const TEMPLATES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/template-list.page').then((m) => m.TemplateListPage),
    title: 'Templates · ProtocolGPT',
  },
  {
    // Literal `new` must precede `:id` so it isn't captured as a template id.
    path: 'new',
    loadComponent: () => import('./pages/template-create.page').then((m) => m.TemplateCreatePage),
    title: 'Create Template · ProtocolGPT',
  },
  {
    path: ':id/preview',
    loadComponent: () =>
      import('@features/template-preview/pages/template-preview.page').then((m) => m.TemplatePreviewPage),
    title: 'Template Preview · ProtocolGPT',
  },
  {
    path: ':id',
    loadComponent: () => import('./pages/template-editor.page').then((m) => m.TemplateEditorPage),
    title: 'Template · ProtocolGPT',
  },
];
