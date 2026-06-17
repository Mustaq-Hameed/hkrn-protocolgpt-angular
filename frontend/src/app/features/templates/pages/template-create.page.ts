import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { TemplateStore } from '@stores/template.store';
import { PROTOCOL_SECTIONS } from '@features/authoring/data/protocol-sections.data';
import { TemplateDocumentComponent } from '../components/template-document/template-document.component';

const MESSAGES: Record<'name' | 'description' | 'version', string> = {
  name: 'A template name of at least 3 characters is required.',
  description: 'Keep the description under 280 characters.',
  version: 'Use a version like 1.0 or 2.1.3.',
};

/**
 * Full-page Create Template designer: a blueprint form on the left and a live,
 * read-only document preview of the protocol template on the right. Section &
 * field editing is coming soon; submitting stores the template in the library.
 */
@Component({
  selector: 'pgpt-template-create-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TemplateDocumentComponent],
  templateUrl: './template-create.page.html',
  styleUrl: './template-create.page.scss',
})
export class TemplateCreatePage {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(TemplateStore);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  protected readonly form = this.fb.nonNullable.group({
    name: ['New Protocol Template', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(280)]],
    version: ['1.0', [Validators.required, Validators.pattern(/^\d+(\.\d+){0,2}$/)]],
  });

  private readonly nameValue = toSignal(this.form.controls.name.valueChanges, {
    initialValue: this.form.controls.name.value,
  });
  protected readonly previewName = computed(() => (this.nameValue() ?? '').trim() || 'New Protocol Template');
  protected readonly descriptionLength = computed(() => this.form.controls.description.value.length);

  /** Section count for the saved template (standard ICH structure). */
  protected readonly totalSections = PROTOCOL_SECTIONS.length;

  /** Imported source document (filename) and drag-over state for the dropzone. */
  protected readonly importedFile = signal<string | null>(null);
  protected readonly dragActive = signal(false);
  protected readonly fileAccept = '.doc,.docx,.pdf,.txt,.md,.rtf';

  // --- Validation -----------------------------------------------------------
  protected showError(control: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.dirty || c.touched);
  }

  protected errorFor(control: 'name' | 'description' | 'version'): string {
    return MESSAGES[control];
  }

  // --- Import from file -----------------------------------------------------
  protected onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.applyFile(file);
    }
    input.value = '';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.applyFile(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(true);
  }

  protected onDragLeave(): void {
    this.dragActive.set(false);
  }

  protected clearFile(): void {
    this.importedFile.set(null);
  }

  private applyFile(file: File): void {
    const baseName = file.name.replace(/\.[^./\\]+$/, '').trim() || 'Imported template';
    this.form.patchValue({ name: baseName });
    this.importedFile.set(file.name);
    this.notify.info('File imported', `${file.name} — review the details, then submit.`);
  }

  // --- Top-bar actions ------------------------------------------------------
  protected discard(): void {
    void this.router.navigate(['/templates']);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.warning('Cannot submit', 'Fix the highlighted fields before submitting.');
      return;
    }
    const v = this.form.getRawValue();
    const template = this.store.addTemplate({
      name: v.name,
      description: v.description.trim() || 'Custom protocol template.',
      category: 'Standard',
      phase: 'Phase III',
      version: v.version,
      sectionCount: this.totalSections,
    });
    this.notify.success('Template submitted', `${template.name} is now in your library.`);
    void this.router.navigate(['/templates']);
  }
}
