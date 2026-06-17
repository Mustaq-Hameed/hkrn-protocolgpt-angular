import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { PreviewField, PreviewFieldType, isDisplayOnlyField } from '../../models/template-preview.model';

const TYPE_LABELS: Record<PreviewFieldType, string> = {
  text: 'Text',
  textarea: 'Text area',
  email: 'Email',
  phone: 'Phone',
  url: 'URL',
  rich_text: 'Rich text',
  number: 'Number',
  decimal: 'Decimal',
  currency: 'Currency',
  percentage: 'Percentage',
  date: 'Date',
  time: 'Time',
  datetime: 'Date & time',
  dropdown: 'Dropdown',
  radio: 'Radio',
  checkbox: 'Checkbox',
  multiselect: 'Multi-select',
  toggle: 'Toggle',
  table: 'Table',
  grid: 'Grid',
  file: 'File upload',
  signature: 'Signature',
  heading: 'Heading',
  label: 'Label',
  divider: 'Divider',
  custom: 'Custom',
};

/** Groups field types into colour families for the type chip. */
const TYPE_FAMILY: Record<PreviewFieldType, string> = {
  text: 'text',
  textarea: 'text',
  email: 'text',
  phone: 'text',
  url: 'text',
  rich_text: 'text',
  number: 'numeric',
  decimal: 'numeric',
  currency: 'numeric',
  percentage: 'numeric',
  date: 'temporal',
  time: 'temporal',
  datetime: 'temporal',
  dropdown: 'choice',
  radio: 'choice',
  checkbox: 'choice',
  multiselect: 'choice',
  toggle: 'choice',
  table: 'structural',
  grid: 'structural',
  file: 'media',
  signature: 'media',
  heading: 'display',
  label: 'display',
  divider: 'display',
  custom: 'custom',
};

/**
 * Read-only renderer for a single configured field (AC-3 / AC-4). Every type is
 * drawn as a static, non-interactive representation — no real form controls, so
 * nothing can be edited. All text is rendered via interpolation (Angular escapes
 * it), so untrusted default/label content cannot inject markup (XSS-safe).
 * Honours required, disabled, default value, help text and validation metadata;
 * hidden fields are filtered out before this renders.
 */
@Component({
  selector: 'pgpt-preview-field-renderer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  templateUrl: './preview-field-renderer.component.html',
  styleUrl: './preview-field-renderer.component.scss',
})
export class PreviewFieldRendererComponent {
  readonly field = input.required<PreviewField>();

  protected readonly options = computed(() => this.field().options ?? []);
  protected readonly isDisplayOnly = computed(() => isDisplayOnlyField(this.field().type));
  protected readonly disabled = computed(() => this.field().disabled === true);

  protected readonly prefix = computed(() => this.field().displaySettings?.prefix ?? '');
  protected readonly suffix = computed(() => this.field().displaySettings?.suffix ?? this.field().units ?? '');
  protected readonly tableColumns = computed(() => this.field().displaySettings?.columns ?? []);
  protected readonly tableRows = computed(() =>
    Array.from({ length: Math.max(1, this.field().displaySettings?.rows ?? 2) }, (_, i) => i),
  );
  protected readonly toggleOn = computed(() => this.field().defaultValue === true);

  protected readonly typeLabel = computed(() => {
    const f = this.field();
    return f.type === 'custom' && f.customComponent ? f.customComponent : TYPE_LABELS[f.type];
  });

  /** Field-type family — drives the colour of the type chip (read-only cue). */
  protected readonly typeFamily = computed(() => TYPE_FAMILY[this.field().type]);

  /** Scalar default rendered inside text-like controls. */
  protected readonly valueText = computed(() => {
    const d = this.field().defaultValue;
    if (d === null || d === undefined || Array.isArray(d) || typeof d === 'boolean') {
      return '';
    }
    return String(d);
  });

  /** Default-selected option label for a dropdown. */
  protected readonly selectedLabel = computed(() => {
    const selected = this.defaultValues();
    const match = this.options().find((o) => selected.includes(o.value));
    return match?.label ?? '';
  });

  /** Read-only validation/constraint summary lines. */
  protected readonly constraints = computed<readonly string[]>(() => {
    const f = this.field();
    const out: string[] = [];
    if (f.required) {
      out.push('Required');
    }
    if (f.disabled) {
      out.push('Disabled');
    }
    const v = f.validationRules;
    if (v?.min !== undefined) {
      out.push(`Min ${v.min}`);
    }
    if (v?.max !== undefined) {
      out.push(`Max ${v.max}`);
    }
    if (v?.minLength !== undefined) {
      out.push(`Min length ${v.minLength}`);
    }
    if (v?.maxLength !== undefined) {
      out.push(`Max length ${v.maxLength}`);
    }
    if (v?.patternHint) {
      out.push(v.patternHint);
    }
    return out;
  });

  protected isSelected(value: string): boolean {
    return this.defaultValues().includes(value);
  }

  private defaultValues(): readonly string[] {
    const d = this.field().defaultValue;
    if (typeof d === 'string') {
      return [d];
    }
    if (Array.isArray(d)) {
      return d.filter((v): v is string => typeof v === 'string');
    }
    return [];
  }
}
