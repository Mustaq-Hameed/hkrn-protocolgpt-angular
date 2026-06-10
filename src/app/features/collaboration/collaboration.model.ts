export type CritiqueSeverity = 'major' | 'minor' | 'comment';

export interface Critique {
  readonly id: string;
  readonly author: string;
  readonly severity: CritiqueSeverity;
  readonly message: string;
  readonly resolved: boolean;
  readonly createdAt: string;
}

export type ReviewRoundStatus = 'open' | 'resolved';

export interface ReviewRound {
  readonly id: string;
  readonly number: number;
  readonly status: ReviewRoundStatus;
  readonly critiques: readonly Critique[];
}

export type ApprovalStepStatus = 'pending' | 'approved' | 'rejected' | 'current';

export interface ApprovalStep {
  readonly id: string;
  readonly role: string;
  readonly approver: string;
  readonly status: ApprovalStepStatus;
}
