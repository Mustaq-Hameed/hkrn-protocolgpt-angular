/** Tenant (sponsor / CRO organization) context for multi-tenant isolation. */
export interface Tenant {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly logoUrl?: string;
  /** When true, 21 CFR Part 11 controls (e-sig, MFA gating) are enforced. */
  readonly part11Enabled: boolean;
}
