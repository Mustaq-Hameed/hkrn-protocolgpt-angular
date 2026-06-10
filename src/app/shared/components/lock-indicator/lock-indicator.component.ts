import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';

/** Compact indicator showing a section's Part 11 edit-lock holder. */
@Component({
  selector: 'pgpt-lock-indicator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RelativeDatePipe],
  templateUrl: './lock-indicator.component.html',
  styleUrl: './lock-indicator.component.scss',
})
export class LockIndicatorComponent {
  readonly lockedBy = input<string>();
  readonly lockedAt = input<string>();
}
