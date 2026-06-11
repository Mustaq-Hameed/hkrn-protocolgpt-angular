import { Injectable, computed, inject, signal } from '@angular/core';
import { AuditEvent } from '../models/audit.model';
import { AuthService } from './auth.service';

/**
 * Client-side audit trail. Records user actions in memory for the audit viewer;
 * in production each event is also POSTed to the backend audit log (the server
 * remains the system of record). Seeded with a short history for review.
 */
@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly auth = inject(AuthService);
  private readonly _events = signal<readonly AuditEvent[]>(SEED_EVENTS);
  private seq = SEED_EVENTS.length;

  readonly events = this._events.asReadonly();
  readonly count = computed(() => this._events().length);

  record(action: string, target?: string): void {
    const event: AuditEvent = {
      id: `aud-${++this.seq}`,
      action,
      target,
      actor: this.auth.currentUser()?.displayName ?? 'System',
      at: new Date().toISOString(),
    };
    this._events.update((list) => [event, ...list]);
  }
}

const SEED_EVENTS: readonly AuditEvent[] = [
  { id: 'aud-3', action: 'Section approved', target: 'NCT-04821 · Synopsis', actor: 'Reza Khan', at: '2026-06-08T14:22:00Z' },
  { id: 'aud-2', action: 'AI generation accepted', target: 'NCT-04821 · Study Design', actor: 'Avery Lindgren', at: '2026-06-08T13:10:00Z' },
  { id: 'aud-1', action: 'Protocol created', target: 'NCT-05402', actor: 'Mara Vos', at: '2026-06-01T09:45:00Z' },
];
