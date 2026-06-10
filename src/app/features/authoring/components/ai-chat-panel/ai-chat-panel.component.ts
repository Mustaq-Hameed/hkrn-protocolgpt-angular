import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ProtocolChatComponent } from '../protocol-chat/protocol-chat.component';
import { ProtocolAiStore } from '../../stores/protocol-ai.store';

const QUICK_PROMPTS: readonly string[] = [
  'Expand Content',
  'Shorten Content',
  'Improve Scientific Language',
  'Add Regulatory Language',
  'Generate Alternative Version',
  'Improve Clinical Writing',
  'Make More Concise',
  'Add Additional Detail',
];

/**
 * AI chat docked below the recommendation panel (PGPT-STORY-011). Subsection-
 * scoped: shows the current subsection, its conversation, quick prompts and a
 * composer. It is always present — there is no open/close.
 */
@Component({
  selector: 'pgpt-ai-chat-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProtocolChatComponent],
  templateUrl: './ai-chat-panel.component.html',
  styleUrl: './ai-chat-panel.component.scss',
})
export class AiChatPanelComponent {
  private readonly store = inject(ProtocolAiStore);

  protected readonly quickPrompts = QUICK_PROMPTS;
  protected readonly draft = signal('');

  protected readonly context = this.store.chatContext;
  protected readonly messages = this.store.chatMessages;

  protected readonly subsectionTitle = computed(() => this.context()?.subsectionTitle ?? 'this subsection');
  protected readonly sectionLabel = computed(() => {
    const c = this.context();
    if (!c) {
      return '';
    }
    return c.subsectionNumber ? `${c.subsectionNumber} · ${c.sectionTitle}` : c.sectionTitle;
  });

  protected onQuickPrompt(prompt: string): void {
    this.store.quickPrompt(prompt);
  }

  protected onDraftInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected send(): void {
    const text = this.draft().trim();
    if (text.length === 0) {
      return;
    }
    this.store.sendMessage(text);
    this.draft.set('');
  }
}
