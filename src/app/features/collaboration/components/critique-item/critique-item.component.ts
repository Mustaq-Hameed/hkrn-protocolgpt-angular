import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Critique } from '../../collaboration.model';

/** A single reviewer critique with a resolve action. */
@Component({
  selector: 'pgpt-critique-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './critique-item.component.html',
  styleUrl: './critique-item.component.scss',
})
export class CritiqueItemComponent {
  readonly critique = input.required<Critique>();
  readonly resolve = output<string>();
}
