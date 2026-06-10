import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SoaCellComponent } from '../soa-cell/soa-cell.component';
import { SoaRow } from '../../../soa.model';

/** One activity row — sticky label + a toggleable cell per visit. */
@Component({
  selector: 'pgpt-soa-activity-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'row' },
  imports: [SoaCellComponent],
  templateUrl: './soa-activity-row.component.html',
  styleUrl: './soa-activity-row.component.scss',
})
export class SoaActivityRowComponent {
  readonly row = input.required<SoaRow>();
  /** Emits the visit id of the toggled cell. */
  readonly cellToggle = output<string>();
}
