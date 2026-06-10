import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Thin regulatory ribbon reinforcing the validated context (ARCH.md §3.1 Part 11). */
@Component({
  selector: 'pgpt-compliance-ribbon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './compliance-ribbon.component.html',
  styleUrl: './compliance-ribbon.component.scss',
})
export class ComplianceRibbonComponent {
  readonly standards = input<readonly string[]>(['21 CFR Part 11', 'GDPR', 'ICH E6(R3)']);
  readonly note = input<string>('All actions are recorded to a tamper-evident audit trail.');
}
