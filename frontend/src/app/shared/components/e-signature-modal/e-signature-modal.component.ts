import { ChangeDetectionStrategy, Component, inject, input, model, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';

export interface SignaturePayload {
  readonly password: string;
  readonly meaning: string;
}

/**
 * 21 CFR Part 11 electronic signature dialog (ARCH.md Rule 6.5.2). Requires
 * password re-entry and a signature meaning. Focus is trapped (CDK) and the IP
 * shown is server-resolved, never client-provided (Rule 6.5.5).
 */
@Component({
  selector: 'pgpt-e-signature-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, A11yModule],
  templateUrl: './e-signature-modal.component.html',
  styleUrl: './e-signature-modal.component.scss',
})
export class ESignatureModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly open = model<boolean>(false);
  readonly signerName = input<string>('');
  readonly ipAddress = input<string>('resolved server-side');

  readonly sign = output<SignaturePayload>();
  readonly cancelled = output<void>();

  protected readonly meanings = ['Approval', 'Authorship', 'Review', 'Responsibility'];

  protected readonly form = this.fb.nonNullable.group({
    meaning: ['Approval', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected get passwordInvalid(): boolean {
    const c = this.form.controls.password;
    return c.invalid && (c.dirty || c.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sign.emit({
      password: this.form.controls.password.value,
      meaning: this.form.controls.meaning.value,
    });
    this.reset();
  }

  protected onCancel(): void {
    this.cancelled.emit();
    this.reset();
  }

  private reset(): void {
    this.form.reset({ meaning: 'Approval', password: '' });
    this.open.set(false);
  }
}
