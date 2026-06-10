import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ProtocolTemplate } from '@shared/types/protocol.model';

/** Template library card with a clone/use action. */
@Component({
  selector: 'pgpt-template-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './template-card.component.html',
  styleUrl: './template-card.component.scss',
})
export class TemplateCardComponent {
  readonly template = input.required<ProtocolTemplate>();
  readonly use = output<ProtocolTemplate>();
}
