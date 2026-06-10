import { ChangeDetectionStrategy, Component, output } from '@angular/core';

/** Prompt card to AI-suggest a Schedule of Activities from comparable trials. */
@Component({
  selector: 'pgpt-soa-ai-suggest',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './soa-ai-suggest.component.html',
  styleUrl: './soa-ai-suggest.component.scss',
})
export class SoaAiSuggestComponent {
  readonly suggest = output<void>();
}
