import { ChangeDetectionStrategy, Component, inject, model, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';
import { ProtocolPhase, TemplateCategory } from '@shared/types/protocol.model';
import { NewTemplateInput } from '@stores/template.store';

const CATEGORIES: readonly TemplateCategory[] = [
  'Standard',
  'Oncology',
  'Cardiology',
  'Neurology',
  'Rare Disease',
  'Vaccine',
  'General',
];

const PHASES: readonly ProtocolPhase[] = ['Phase I', 'Phase I/II', 'Phase II', 'Phase III', 'Phase IV'];

/**
 * Dialog for adding a user-created protocol template (PGPT-STORY-TEMPLATES-001
 * follow-up). Mirrors the Part-11 modal pattern: scrim + trapped focus + the
 * shared `pgpt-field` form convention. User templates are never Featured.
 */
@Component({
  selector: 'pgpt-template-create-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, A11yModule],
  templateUrl: './template-create-modal.component.html',
  styleUrl: './template-create-modal.component.scss',
})
export class TemplateCreateModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly open = model<boolean>(false);
  readonly created = output<NewTemplateInput>();
  readonly cancelled = output<void>();

  protected readonly categories = CATEGORIES;
  protected readonly phases = PHASES;

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    category: ['Standard' as TemplateCategory, Validators.required],
    phase: ['Phase III' as ProtocolPhase, Validators.required],
    description: ['', Validators.required],
    version: ['1.0', Validators.required],
    sectionCount: [15, [Validators.required, Validators.min(1)]],
  });

  protected get nameInvalid(): boolean {
    const c = this.form.controls.name;
    return c.invalid && (c.dirty || c.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.created.emit(this.form.getRawValue());
    this.reset();
  }

  protected onCancel(): void {
    this.cancelled.emit();
    this.reset();
  }

  private reset(): void {
    this.form.reset({
      name: '',
      category: 'Standard',
      phase: 'Phase III',
      description: '',
      version: '1.0',
      sectionCount: 15,
    });
    this.open.set(false);
  }
}
