import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SoaVisit } from '../../../soa.model';

/** Sticky header row of the SoA grid — one column header per visit. */
@Component({
  selector: 'pgpt-soa-header-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'row' },
  templateUrl: './soa-header-row.component.html',
  styleUrl: './soa-header-row.component.scss',
})
export class SoaHeaderRowComponent {
  readonly visits = input.required<readonly SoaVisit[]>();
}
