import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RichTextEditorComponent } from '../section-editor/rich-text-editor/rich-text-editor.component';
import { FieldDef, FieldValue, RepeaterRow } from '../../models/protocol-template.model';

/**
 * Single entry point for every field type (ARCH.md / story rule — all fields go
 * through `pgpt-field-renderer`). rich_text defers its editor until the edit
 * lock is acquired (`editable`).
 */
@Component({
  selector: 'pgpt-field-renderer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RichTextEditorComponent],
  templateUrl: './field-renderer.component.html',
  styleUrl: './field-renderer.component.scss',
})
export class FieldRendererComponent {
  readonly field = input.required<FieldDef>();
  readonly value = input<FieldValue>(null);
  /** When true, rich_text loads its editor; otherwise a read-only view shows. */
  readonly editable = input<boolean>(true);
  readonly valueChange = output<FieldValue>();

  protected readonly stringValue = computed(() => {
    const v = this.value();
    return typeof v === 'string' ? v : '';
  });
  protected readonly numberValue = computed(() => {
    const v = this.value();
    return typeof v === 'number' ? v : null;
  });
  protected readonly boolValue = computed(() => this.value() === true);
  protected readonly rows = computed<readonly RepeaterRow[]>(() => {
    const v = this.value();
    return Array.isArray(v) ? v : [];
  });

  protected onText(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    this.valueChange.emit(target.value);
  }

  protected onNumber(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.valueChange.emit(raw === '' ? null : Number(raw));
  }

  protected onRich(value: string): void {
    this.valueChange.emit(value);
  }

  protected toggleBool(): void {
    this.valueChange.emit(!this.boolValue());
  }

  protected addRow(): void {
    const row: RepeaterRow = {};
    for (const f of this.field().rowFields ?? []) {
      row[f.id] = '';
    }
    this.valueChange.emit([...this.rows(), row]);
  }

  protected removeRow(index: number): void {
    this.valueChange.emit(this.rows().filter((_, i) => i !== index));
  }

  protected updateCell(index: number, key: string, event: Event): void {
    const val = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    const next = this.rows().map((r, i) => (i === index ? { ...r, [key]: val } : r));
    this.valueChange.emit(next);
  }

  /** trackBy combining field id + row index (story rule). */
  protected trackRow = (index: number): string => `${this.field().id}-${index}`;
}
