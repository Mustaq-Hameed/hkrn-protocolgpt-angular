import { Injectable, computed, signal } from '@angular/core';
import { ApprovalStep, ReviewRound } from '../collaboration.model';

/**
 * Review & approval state for a section (EPIC-05). Holds open critiques and the
 * approval chain; production syncs with the backend approval endpoints.
 */
@Injectable({ providedIn: 'root' })
export class ApprovalService {
  private readonly _rounds = signal<readonly ReviewRound[]>(SEED_ROUNDS);
  private readonly _chain = signal<readonly ApprovalStep[]>(SEED_CHAIN);

  readonly rounds = this._rounds.asReadonly();
  readonly chain = this._chain.asReadonly();

  readonly openCritiqueCount = computed(() =>
    this._rounds()
      .flatMap((r) => r.critiques)
      .filter((c) => !c.resolved).length,
  );

  resolveCritique(roundId: string, critiqueId: string): void {
    this._rounds.update((rounds) =>
      rounds.map((round) =>
        round.id !== roundId
          ? round
          : {
              ...round,
              critiques: round.critiques.map((c) =>
                c.id === critiqueId ? { ...c, resolved: true } : c,
              ),
            },
      ),
    );
  }

  approveStep(stepId: string): void {
    this._chain.update((chain) => {
      const index = chain.findIndex((s) => s.id === stepId);
      return chain.map((step, i) => {
        if (i === index) {
          return { ...step, status: 'approved' };
        }
        if (i === index + 1 && step.status === 'pending') {
          return { ...step, status: 'current' };
        }
        return step;
      });
    });
  }
}

const SEED_ROUNDS: readonly ReviewRound[] = [
  {
    id: 'rr-1',
    number: 1,
    status: 'open',
    critiques: [
      { id: 'cq-1', author: 'Reza Khan', severity: 'major', message: 'Primary endpoint must specify the estimand per ICH E9(R1).', resolved: false, createdAt: '2026-06-08T10:00:00Z' },
      { id: 'cq-2', author: 'Lin Park', severity: 'minor', message: 'Clarify the screening window for laboratory assessments.', resolved: false, createdAt: '2026-06-08T10:30:00Z' },
      { id: 'cq-3', author: 'Reza Khan', severity: 'comment', message: 'Nicely structured inclusion criteria.', resolved: true, createdAt: '2026-06-08T11:00:00Z' },
    ],
  },
];

const SEED_CHAIN: readonly ApprovalStep[] = [
  { id: 'as-1', role: 'Medical Writer', approver: 'Mara Vos', status: 'approved' },
  { id: 'as-2', role: 'Regulatory Affairs', approver: 'Avery Lindgren', status: 'current' },
  { id: 'as-3', role: 'Sponsor / PI', approver: 'Dr. Cho', status: 'pending' },
];
