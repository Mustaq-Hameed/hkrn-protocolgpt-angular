import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ChatMessage } from '../../models/subsection-context.model';

/** Subsection-scoped conversation thread with quick prompts. */
@Component({
  selector: 'pgpt-protocol-chat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './protocol-chat.component.html',
  styleUrl: './protocol-chat.component.scss',
})
export class ProtocolChatComponent {
  readonly messages = input<readonly ChatMessage[]>([]);
  readonly quickPrompts = input<readonly string[]>([]);
  readonly subsectionTitle = input<string>('this subsection');

  readonly quickPrompt = output<string>();
}
