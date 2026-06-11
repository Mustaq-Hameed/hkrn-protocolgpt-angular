import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

/**
 * Top-level routing. Every feature is lazy-loaded (ARCH.md Rule 6.1.6).
 *
 * The authenticated app lives under the Shell layout (gated by `authGuard`);
 * `/auth/*` renders outside the shell. Per-route role/part11 gating is applied
 * inside the relevant feature route files.
 *
 * PROJECT_SPEC feature mapping:
 *   /protocol-studio → features/authoring
 *   /ai-review       → features/ai-generation
 */
export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/layouts/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
        title: 'Dashboard · ProtocolGPT',
      },
      {
        path: 'projects',
        loadChildren: () =>
          import('./features/projects/projects.routes').then((m) => m.PROJECTS_ROUTES),
      },
      {
        path: 'templates',
        loadChildren: () =>
          import('./features/templates/templates.routes').then((m) => m.TEMPLATES_ROUTES),
      },
      {
        path: 'protocol-studio',
        loadChildren: () =>
          import('./features/authoring/authoring.routes').then((m) => m.AUTHORING_ROUTES),
      },
      {
        path: 'ai-review',
        loadChildren: () =>
          import('./features/ai-generation/ai-generation.routes').then(
            (m) => m.AI_GENERATION_ROUTES,
          ),
      },
      {
        path: 'soa',
        loadChildren: () => import('./features/soa/soa.routes').then((m) => m.SOA_ROUTES),
      },
      {
        path: 'search',
        loadComponent: () => import('./features/search/search.page').then((m) => m.SearchPage),
        title: 'Search · ProtocolGPT',
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.page').then((m) => m.NotificationsPage),
        title: 'Notifications · ProtocolGPT',
      },
      {
        path: 'audit',
        canActivate: [roleGuard],
        data: { roles: ['regulatory_affairs', 'tenant_admin', 'platform_admin'] },
        loadComponent: () => import('./features/audit/audit.page').then((m) => m.AuditPage),
        title: 'Audit trail · ProtocolGPT',
      },
      {
        path: 'corpus',
        canActivate: [roleGuard],
        data: { roles: ['platform_admin'] },
        loadChildren: () => import('./features/corpus/corpus.routes').then((m) => m.CORPUS_ROUTES),
      },
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: ['tenant_admin', 'platform_admin'] },
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
