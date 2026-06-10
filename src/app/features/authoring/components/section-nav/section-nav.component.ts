import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { SectionNavVm } from '../../stores/authoring.store';

/** Left rail of Protocol Studio — Front Matter group + numbered sections with
 * status dot, lock icon, fill badge, and an overall completion bar. */
@Component({
  selector: 'pgpt-section-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-nav.component.html',
  styleUrl: './section-nav.component.scss',
})
export class SectionNavComponent {
  readonly items = input.required<readonly SectionNavVm[]>();
  readonly activeId = input<string | null>(null);
  readonly collapsed = input<boolean>(false);
  /** When true, the numbered protocol sections are locked until the structure
   * is created from Study Information. */
  readonly structureLocked = input<boolean>(false);
  readonly selectSection = output<string>();
  readonly toggleCollapsed = output<void>();

  protected readonly frontMatterOpen = signal(true);

  protected readonly frontMatter = computed(() =>
    this.items().filter((i) => i.group === 'front-matter'),
  );
  protected readonly numbered = computed(() => this.items().filter((i) => !i.group));

  protected toggleFrontMatter(): void {
    this.frontMatterOpen.update((o) => !o);
  }

  protected iconFor(item: SectionNavVm): string {
    return item.group === 'front-matter' ? 'SI' : String(item.number ?? '');
  }
}
