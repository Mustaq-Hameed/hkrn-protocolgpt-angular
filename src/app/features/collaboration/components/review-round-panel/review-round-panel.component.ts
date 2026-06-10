import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CritiqueItemComponent } from '../critique-item/critique-item.component';
import { ReviewRound } from '../../collaboration.model';

/** A review round — header with open count plus its critiques. */
@Component({
  selector: 'pgpt-review-round-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CritiqueItemComponent],
  templateUrl: './review-round-panel.component.html',
  styleUrl: './review-round-panel.component.scss',
})
export class ReviewRoundPanelComponent {
  readonly round = input.required<ReviewRound>();
  readonly resolve = output<string>();

  protected readonly openCount = computed(
    () => this.round().critiques.filter((c) => !c.resolved).length,
  );
}
