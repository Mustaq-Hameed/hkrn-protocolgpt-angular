import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Banner controlling a section's Part 11 edit lock. */
@Component({
  selector: 'pgpt-section-lock-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-lock-banner.component.html',
  styleUrl: './section-lock-banner.component.scss',
})
export class SectionLockBannerComponent {
  /** Set when the section is currently locked by someone. */
  readonly lockedBy = input<string>();
  readonly requestLock = output<void>();
  readonly requestUnlock = output<void>();
}
