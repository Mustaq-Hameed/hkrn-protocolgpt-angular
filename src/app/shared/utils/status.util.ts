import { ProjectStatus, SectionStatus } from '@shared/types/protocol.model';

export type AnyStatus = ProjectStatus | SectionStatus;

export interface StatusMeta {
  readonly label: string;
  /** BEM modifier → `.pgpt-status--{modifier}` and the matching color tokens. */
  readonly modifier: string;
}

/** Single source of truth mapping every status to its label + color modifier. */
export const STATUS_META: Record<AnyStatus, StatusMeta> = {
  draft: { label: 'Draft', modifier: 'draft' },
  in_review: { label: 'In Review', modifier: 'review' },
  approved: { label: 'Approved', modifier: 'approved' },
  revoked: { label: 'Revoked', modifier: 'revoked' },
  locked: { label: 'Locked', modifier: 'locked' },
  generating: { label: 'Generating', modifier: 'generating' },
};

export function statusMeta(status: AnyStatus): StatusMeta {
  return STATUS_META[status];
}
