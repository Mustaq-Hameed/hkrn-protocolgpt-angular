import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ProtocolTemplate } from '@shared/types/protocol.model';

/** Template library card with read-only preview and use actions. */
@Component({
  selector: 'pgpt-template-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './template-card.component.html',
  styleUrl: './template-card.component.scss',
})
export class TemplateCardComponent {
  readonly template = input.required<ProtocolTemplate>();
  /** Open the read-only preview of the template. */
  readonly preview = output<ProtocolTemplate>();
  /** Delete a user-created template (built-in blueprints are not deletable). */
  readonly remove = output<ProtocolTemplate>();

  /** Only user-created templates (custom ids) can be deleted. */
  protected readonly deletable = computed(() => this.template().id.startsWith('custom-'));
}
