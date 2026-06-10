import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Rich-text editing surface. Loaded lazily (via `@defer`) only once an edit
 * lock is acquired (ARCH.md §6.4) — this keeps the heavier editor out of the
 * initial Protocol Studio chunk. A styled plain surface stands in for the full
 * ProseMirror integration in the foundation build.
 */
@Component({
  selector: 'pgpt-rich-text-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './rich-text-editor.component.html',
  styleUrl: './rich-text-editor.component.scss',
})
export class RichTextEditorComponent {
  readonly value = input<string>('');
  readonly placeholder = input<string>('Write…');
  readonly valueChange = output<string>();

  protected onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLTextAreaElement).value);
  }
}
