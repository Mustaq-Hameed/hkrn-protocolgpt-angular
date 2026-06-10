import { Routes } from '@angular/router';

export const TEMPLATES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/template-list.page').then((m) => m.TemplateListPage),
    title: 'Templates · ProtocolGPT',
  },
  {
    path: ':id',
    loadComponent: () => import('./pages/template-editor.page').then((m) => m.TemplateEditorPage),
    title: 'Template · ProtocolGPT',
  },
];
