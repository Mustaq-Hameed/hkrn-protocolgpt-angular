import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ApprovalStep } from '../../collaboration.model';

/** Vertical approval chain with per-step status and an approve action. */
@Component({
  selector: 'pgpt-approval-chain-display',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './approval-chain-display.component.html',
  styleUrl: './approval-chain-display.component.scss',
})
export class ApprovalChainDisplayComponent {
  readonly steps = input.required<readonly ApprovalStep[]>();
  readonly approve = output<string>();
}
