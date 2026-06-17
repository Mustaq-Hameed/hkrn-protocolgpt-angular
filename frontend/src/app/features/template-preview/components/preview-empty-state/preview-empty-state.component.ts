import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';

/** Empty state for a preview with no sections (AC empty-states). */
@Component({
  selector: 'pgpt-preview-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmptyStateComponent],
  template: `<pgpt-empty-state [heading]="heading()" [description]="message()" />`,
})
export class PreviewEmptyStateComponent {
  readonly heading = input<string>('No sections');
  readonly message = input<string>('Template contains no sections.');
}
