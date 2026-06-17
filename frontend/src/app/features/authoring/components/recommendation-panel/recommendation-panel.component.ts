import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AiChatPanelComponent } from '../ai-chat-panel/ai-chat-panel.component';
import { RecommendationStore } from '../../stores/recommendation.store';

type PanelTab = 'recommendations' | 'chat';

/**
 * Fixed-right AI workspace (PGPT-STORY-011): two tabs — Recommendations (a
 * single-select list + Regenerate) and an AI Chat scoped to the active
 * subsection. Clicking a subsection in the editor activates this panel for it.
 */
@Component({
  selector: 'pgpt-recommendation-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AiChatPanelComponent],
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

  protected readonly tab = signal<PanelTab>('recommendations');

  protected setTab(tab: PanelTab): void {
    this.tab.set(tab);
  }

  protected onSelect(index: number): void {
    this.store.select(index);
  }

  protected onRegenerate(): void {
    this.store.regenerate();
  }
}
