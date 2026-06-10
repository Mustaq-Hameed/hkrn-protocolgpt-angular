import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
// TEMPORARILY DISABLED — Ask AI / docked chat hidden for now (keep for re-enable).
// import { AiChatPanelComponent } from '../ai-chat-panel/ai-chat-panel.component';
import { RecommendationStore } from '../../stores/recommendation.store';

/**
 * Fixed-right AI Recommendations workspace (PGPT-STORY-011): a single-select
 * checkbox list sourced from `recommendations.items` and a Regenerate action
 * that rewrites the subsection from the selected item.
 *
 * The subsection-scoped AI chat is temporarily hidden (code retained); re-add
 * `AiChatPanelComponent` to `imports` and the `pgpt-ai-chat-panel` block to the
 * template to restore it.
 */
@Component({
  selector: 'pgpt-recommendation-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './recommendation-panel.component.html',
  styleUrl: './recommendation-panel.component.scss',
})
export class RecommendationPanelComponent {
  private readonly store = inject(RecommendationStore);

  protected readonly generating = this.store.generating;
  protected readonly regenerating = this.store.regenerating;
  protected readonly hasItems = this.store.hasItems;
  protected readonly items = this.store.items;
  protected readonly selectedIndex = this.store.selectedIndex;
  protected readonly canRegenerate = this.store.canRegenerate;
  protected readonly subsectionTitle = this.store.subsectionTitle;
  protected readonly descriptive = this.store.descriptive;

  protected onSelect(index: number): void {
    this.store.select(index);
  }

  protected onRegenerate(): void {
    this.store.regenerate();
  }
}
