/** A client-recorded audit trail entry (21 CFR Part 11 / ARCH.md §6.5). */
export interface AuditEvent {
  readonly id: string;
  readonly action: string;
  readonly target?: string;
  readonly actor: string;
  readonly at: string;
}
