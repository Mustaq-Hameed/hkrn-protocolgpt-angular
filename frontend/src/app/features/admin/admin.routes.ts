import { Routes } from '@angular/router';

/** Tenant & platform administration (EPIC-11). */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/admin.page').then((m) => m.AdminPage),
    title: 'Administration · ProtocolGPT',
  },
];
