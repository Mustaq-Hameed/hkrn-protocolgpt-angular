import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SoaFootnote } from '../../soa.model';

/** Lists SoA footnotes with their markers. */
@Component({
  selector: 'pgpt-soa-footnote-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './soa-footnote-panel.component.html',
  styleUrl: './soa-footnote-panel.component.scss',
})
export class SoaFootnotePanelComponent {
  readonly footnotes = input.required<readonly SoaFootnote[]>();
}
