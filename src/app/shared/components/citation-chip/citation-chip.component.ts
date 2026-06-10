import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Citation } from '@shared/types/ai.model';

/** Inline citation marker `[n] Source` — clickable to open the citation panel. */
@Component({
  selector: 'pgpt-citation-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './citation-chip.component.html',
  styleUrl: './citation-chip.component.scss',
})
export class CitationChipComponent {
  readonly citation = input.required<Citation>();
  readonly selectCitation = output<Citation>();
}
