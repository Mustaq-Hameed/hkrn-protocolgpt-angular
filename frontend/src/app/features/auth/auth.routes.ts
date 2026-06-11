import { Routes } from '@angular/router';

/** Authentication flows — rendered outside the application shell. */
export const AUTH_ROUTES: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage),
    title: 'Sign in · ProtocolGPT',
  },
  {
    path: 'mfa',
    loadComponent: () => import('./pages/mfa-prompt.page').then((m) => m.MfaPromptPage),
    title: 'Verify identity · ProtocolGPT',
  },
  {
    path: 'sso-callback',
    loadComponent: () => import('./pages/sso-callback.page').then((m) => m.SsoCallbackPage),
    title: 'Signing in · ProtocolGPT',
  },
];
