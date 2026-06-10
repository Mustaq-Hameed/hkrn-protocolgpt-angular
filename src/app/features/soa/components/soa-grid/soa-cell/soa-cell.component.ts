import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** One activity×visit cell. Toggling schedules/unschedules the assessment. */
@Component({
  selector: 'pgpt-soa-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'gridcell' },
  templateUrl: './soa-cell.component.html',
  styleUrl: './soa-cell.component.scss',
})
export class SoaCellComponent {
  readonly scheduled = input<boolean>(false);
  readonly label = input<string>('');
  readonly toggled = output<void>();
}
