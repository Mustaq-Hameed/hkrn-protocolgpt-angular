import { Routes } from '@angular/router';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/project-list.page').then((m) => m.ProjectListPage),
    title: 'Projects · ProtocolGPT',
  },
  {
    path: 'new',
    loadComponent: () => import('./pages/project-create.page').then((m) => m.ProjectCreatePage),
    title: 'New protocol · ProtocolGPT',
  },
];
