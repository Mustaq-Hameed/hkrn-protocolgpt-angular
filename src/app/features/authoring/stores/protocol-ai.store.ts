import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { AiContextService } from '../services/ai-context.service';
import { AiChatService } from '../services/ai-chat.service';
import { ChatMessage, SubsectionContext } from '../models/subsection-context.model';
import { AuthoringStore } from './authoring.store';

interface ProtocolAiState {
  /** Subsection the chat is scoped to (null → falls back to the active section). */
  readonly chatSubsectionId: string | null;
  readonly messagesBySubsection: Readonly<Record<string, readonly ChatMessage[]>>;
}

const initialState: ProtocolAiState = {
  chatSubsectionId: null,
  messagesBySubsection: {},
};

/**
 * Subsection-scoped AI chat state (PGPT-STORY-011). The chat lives permanently
 * below the recommendation panel, so there is no open/close — it is always
 * scoped to the current subsection (or the active section's first subsection).
 */
export const ProtocolAiStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => {
    const context = inject(AiContextService);
    const authoring = inject(AuthoringStore);
    const scopedId = computed<string | null>(() => {
      const explicit = store.chatSubsectionId();
      if (explicit) {
        return explicit;
      }
      const section = authoring.activeSection();
      return section ? context.firstSubsectionId(section.id) : null;
    });
    return {
      scopedSubsectionId: scopedId,
      chatContext: computed<SubsectionContext | null>(() => {
        const id = scopedId();
        return id ? context.contextFor(id) : null;
      }),
      chatMessages: computed<readonly ChatMessage[]>(
        () => store.messagesBySubsection()[scopedId() ?? ''] ?? [],
      ),
    };
  }),
  withMethods((store) => {
    const context = inject(AiContextService);
    const authoring = inject(AuthoringStore);
    const chat = inject(AiChatService);

    const scopedId = (): string | null => {
      const explicit = store.chatSubsectionId();
      if (explicit) {
        return explicit;
      }
      const section = authoring.activeSection();
      return section ? context.firstSubsectionId(section.id) : null;
    };

    const pushMessage = (text: string): void => {
      const trimmed = text.trim();
      const id = scopedId();
      if (trimmed.length === 0 || !id) {
        return;
      }
      const reply: ChatMessage = { role: 'assistant', text: chat.reply(id, trimmed) };
      const current = store.messagesBySubsection()[id] ?? [];
      patchState(store, {
        messagesBySubsection: {
          ...store.messagesBySubsection(),
          [id]: [...current, { role: 'user', text: trimmed }, reply],
        },
      });
    };

    return {
      /** Scope the chat to a specific subsection (Generate / Ask AI). */
      scopeTo(subsectionId: string): void {
        patchState(store, { chatSubsectionId: subsectionId });
      },
      /** Scope the chat to the active section's first subsection (floating button). */
      scopeToActiveSection(): void {
        const section = authoring.activeSection();
        patchState(store, {
          chatSubsectionId: section ? context.firstSubsectionId(section.id) : null,
        });
      },
      sendMessage(text: string): void {
        pushMessage(text);
      },
      quickPrompt(prompt: string): void {
        pushMessage(prompt);
      },
    };
  }),
);
