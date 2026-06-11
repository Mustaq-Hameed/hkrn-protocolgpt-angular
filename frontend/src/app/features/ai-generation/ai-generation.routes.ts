import { Routes } from '@angular/router';

/** AI Review (PROJECT_SPEC: /ai-review → features/ai-generation). */
export const AI_GENERATION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/ai-review.page').then((m) => m.AiReviewPage),
    title: 'AI Review · ProtocolGPT',
  },
];
