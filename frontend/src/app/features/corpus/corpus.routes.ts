import { Routes } from '@angular/router';

/** Corpus administration (EPIC-06, platform_admin). */
export const CORPUS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/corpus.page').then((m) => m.CorpusPage),
    title: 'Corpus · ProtocolGPT',
  },
];
