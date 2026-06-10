import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/** Reusable search input with a clear affordance. Two-way bound via `value`. */
@Component({
  selector: 'pgpt-search-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent {
  readonly value = model<string>('');
  readonly placeholder = input<string>('Search…');
  readonly ariaLabel = input<string>('Search');

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected clear(): void {
    this.value.set('');
  }
}
