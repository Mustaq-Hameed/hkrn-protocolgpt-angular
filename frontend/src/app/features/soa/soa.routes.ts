import { Routes } from '@angular/router';

/** Schedule of Activities (EPIC-08). */
export const SOA_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/soa.page').then((m) => m.SoaPage),
    title: 'Schedule of Activities · ProtocolGPT',
  },
];
