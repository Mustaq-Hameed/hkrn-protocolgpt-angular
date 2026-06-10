import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Small monospace version pill (e.g. `v3.2`), optionally flagged as draft. */
@Component({
  selector: 'pgpt-version-indicator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './version-indicator.component.html',
  styleUrl: './version-indicator.component.scss',
})
export class VersionIndicatorComponent {
  readonly version = input.required<string>();
  readonly draft = input<boolean>(false);
}
