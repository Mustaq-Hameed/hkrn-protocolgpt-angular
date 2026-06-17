import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PROTOCOL_SECTIONS } from '@features/authoring/data/protocol-sections.data';

/**
 * Read-only, real-world protocol document preview of a template. Renders the
 * standard ICH structure with document typography (serif body, numbered
 * headings, ruled subsections, page margins) — shared by the Create Template
 * preview and the template Preview page so both look identical.
 */
@Component({
  selector: 'pgpt-template-document',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './template-document.component.html',
  styleUrl: './template-document.component.scss',
})
export class TemplateDocumentComponent {
  readonly title = input.required<string>();
  readonly version = input('1.0');
  readonly description = input<string>('');

  protected readonly sections = PROTOCOL_SECTIONS;
  protected readonly totalSections = PROTOCOL_SECTIONS.length;
  /** Cover page + one page per section. */
  protected readonly totalPages = PROTOCOL_SECTIONS.length + 1;
}
