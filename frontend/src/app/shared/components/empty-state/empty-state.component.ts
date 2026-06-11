import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Elegant empty state with optional icon and projected `[action]` slot. */
@Component({
  selector: 'pgpt-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  /** Optional single-path SVG icon `d` attribute. */
  readonly icon = input<string>(
    'M9 13h6M9 17h6M9 9h2M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
  );
}
