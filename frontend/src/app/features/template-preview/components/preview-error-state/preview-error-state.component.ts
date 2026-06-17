import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Error state with Retry / Back actions (AC error-state). */
@Component({
  selector: 'pgpt-preview-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './preview-error-state.component.html',
  styleUrl: './preview-error-state.component.scss',
})
export class PreviewErrorStateComponent {
  readonly message = input<string>('Unable to load template preview.');

  readonly retry = output<void>();
  readonly back = output<void>();
}
