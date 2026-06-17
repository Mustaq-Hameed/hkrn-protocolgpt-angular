import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { ProtocolExportService } from '../services/protocol-export.service';
import { AuthoringStore } from '../stores/authoring.store';

/** Approximate printable content height (px) of one A4 page — used to estimate
 *  the page each section lands on for the table of contents. Exact pagination is
 *  produced by the PDF export. */
const PAGE_CONTENT_PX = 980;

/**
 * Read-only Protocol Preview — renders the authored protocol as a formatted
 * document (title page, table of contents with page numbers, and every section
 * with its generated content), and offers PDF / Word export. Content is rendered
 * via interpolation (Angular escapes it), so authored text cannot inject markup.
 */
@Component({
  selector: 'pgpt-protocol-preview-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './protocol-preview.page.html',
  styleUrl: './protocol-preview.page.scss',
})
export class ProtocolPreviewPage {
  /** Bound from the `:projectId` route param (withComponentInputBinding). */
  readonly projectId = input<string>();

  private readonly exporter = inject(ProtocolExportService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly authoring = inject(AuthoringStore);

  /** Whether the protocol has been submitted to draft. */
  protected readonly submitted = this.authoring.sentToDraft;
  /** Reviewers this protocol is routed to (chosen on the create form). */
  protected readonly reviewers = this.authoring.reviewers;

  private readonly sheet = viewChild<ElementRef<HTMLElement>>('sheet');

  /** Reactive document model — rebuilds when the authored content changes. */
  protected readonly doc = computed(() => this.exporter.buildDocument());

  /** Map of section/subsection id → estimated page number (filled after render). */
  protected readonly pageMap = signal<ReadonlyMap<string, number>>(new Map());

  /** Export-format dropdown open state. */
  protected readonly exportMenuOpen = signal(false);

  protected readonly draftedCount = computed(() => {
    let n = 0;
    for (const section of this.doc().sections) {
      for (const sub of section.subsections) {
        if (sub.drafted) {
          n++;
        }
      }
    }
    return n;
  });

  protected readonly totalCount = computed(() =>
    this.doc().sections.reduce((sum, s) => sum + s.subsections.length, 0),
  );

  constructor() {
    afterNextRender(() => this.measurePages());
  }

  protected pageOf(id: string): number | null {
    return this.pageMap().get(id) ?? null;
  }

  protected goToAnchor(id: string): void {
    const host = this.sheet()?.nativeElement;
    host?.querySelector(`#doc-${CSS.escape(id)}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected back(): void {
    const id = this.projectId();
    void this.router.navigate(id ? ['/protocol-studio', id] : ['/protocol-studio']);
  }

  /** Send the protocol to the assigned reviewer(s) (the final authoring action). */
  protected submit(): void {
    if (this.submitted()) {
      return;
    }
    this.authoring.sendToDraft();
    const names = this.reviewers().map((r) => r.name).join(', ');
    this.notify.success(
      'Sent for review',
      names ? `Routed to ${names}.` : 'No reviewer was assigned — saved to draft for review.',
    );
  }

  protected toggleExportMenu(): void {
    this.exportMenuOpen.update((open) => !open);
  }

  protected closeExportMenu(): void {
    this.exportMenuOpen.set(false);
  }

  protected exportPdf(): void {
    this.closeExportMenu();
    this.exporter.exportPdf(this.pageMap());
    this.notify.info('Export to PDF', 'Opening the print dialog — choose “Save as PDF”.');
  }

  protected exportWord(): void {
    this.closeExportMenu();
    this.exporter.exportWord(this.pageMap());
    this.notify.success('Export to Word', 'Your .doc file is downloading.');
  }

  /** Estimate the page each anchored heading lands on (offset ÷ page height). */
  private measurePages(): void {
    const host = this.sheet()?.nativeElement;
    if (!host) {
      return;
    }
    const map = new Map<string, number>();
    for (const el of Array.from(host.querySelectorAll<HTMLElement>('[data-page-anchor]'))) {
      const id = el.dataset['pageAnchor'];
      if (id) {
        map.set(id, Math.floor(el.offsetTop / PAGE_CONTENT_PX) + 1);
      }
    }
    this.pageMap.set(map);
  }
}
