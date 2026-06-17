import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  PreviewField,
  PreviewSection,
  fieldIsFullWidth,
  orderedVisibleFields,
  orderedVisibleGroups,
  sectionColumns,
  sectionIsEmpty,
} from '../../models/template-preview.model';
import { PreviewFieldRendererComponent } from '../preview-field-renderer/preview-field-renderer.component';

/**
 * Renders one configured section (AC-2): sequence number, title, description,
 * single/multi-column field layout and nested groups. Sections, groups and
 * fields are filtered by `visible` and sorted by `order`. Collapsible (an
 * allowed read-only action). Shows "No fields configured." when empty.
 * `content-visibility` keeps large templates (100+ sections) cheap to render.
 */
@Component({
  selector: 'pgpt-preview-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PreviewFieldRendererComponent],
  templateUrl: './preview-section.component.html',
  styleUrl: './preview-section.component.scss',
})
export class PreviewSectionComponent {
  readonly section = input.required<PreviewSection>();

  /** Sections start collapsed — the reader expands the ones they want to inspect. */
  protected readonly collapsed = signal(true);

  protected readonly bodyId = computed(() => `pgpt-psec-body-${this.section().id}`);
  protected readonly seq = computed(() => this.section().number ?? this.section().order);
  protected readonly columns = computed(() => sectionColumns(this.section()));
  protected readonly fields = computed(() => orderedVisibleFields(this.section().fields));
  protected readonly groups = computed(() =>
    orderedVisibleGroups(this.section()).map((g) => {
      // Split a leading dotted number ("1.1.1") from the title so the view can
      // render it as a distinct numeral pill (e.g. "1.1.1" · "Disease Overview").
      const [head, ...rest] = (g.title ?? '').trim().split(/\s+/);
      const hasNumber = /^[\d.]+$/.test(head);
      return {
        ...g,
        fields: orderedVisibleFields(g.fields),
        num: hasNumber ? head : '',
        name: hasNumber ? rest.join(' ') : (g.title ?? ''),
      };
    }),
  );
  protected readonly isEmpty = computed(() => sectionIsEmpty(this.section()));

  /** Subsection / field counts shown as a summary in the (collapsed) header. */
  protected readonly groupCount = computed(() => this.groups().length);
  protected readonly fieldCount = computed(
    () => this.fields().length + this.groups().reduce((sum, g) => sum + g.fields.length, 0),
  );

  protected fullWidth(field: PreviewField): boolean {
    return fieldIsFullWidth(field);
  }

  protected toggle(): void {
    this.collapsed.update((c) => !c);
  }
}
