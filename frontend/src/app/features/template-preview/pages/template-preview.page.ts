import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import {
  PreviewViewState,
  PublishState,
  orderedVisibleSections,
  sectionIsEmpty,
} from '../models/template-preview.model';
import { TemplatePreviewService } from '../services/template-preview.service';
import { PreviewHeaderComponent } from '../components/preview-header/preview-header.component';
import { PreviewEmptyStateComponent } from '../components/preview-empty-state/preview-empty-state.component';
import { PreviewErrorStateComponent } from '../components/preview-error-state/preview-error-state.component';
import { PreviewSkeletonComponent } from '../components/preview-skeleton/preview-skeleton.component';
import { TemplateDocumentComponent } from '@features/templates/components/template-document/template-document.component';

const FALLBACK_ERROR = 'Unable to load template preview.';

/**
 * Read-only Template Preview page (AC-1..4). Owns two signal state machines —
 * load (loading → loaded | error; loaded may be empty) and publish
 * (idle → confirming → publishing → published | failed). RxJS is used only for
 * the async fetch/publish. Read-only by construction: it renders no editing
 * affordances; the only actions are scroll, expand/collapse, back, and publish.
 */
@Component({
  selector: 'pgpt-template-preview-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    A11yModule,
    PreviewHeaderComponent,
    PreviewEmptyStateComponent,
    PreviewErrorStateComponent,
    PreviewSkeletonComponent,
    TemplateDocumentComponent,
  ],
  templateUrl: './template-preview.page.html',
  styleUrl: './template-preview.page.scss',
})
export class TemplatePreviewPage implements OnInit {
  /** Bound from the `:id` route param (withComponentInputBinding); deep-linkable. */
  readonly id = input.required<string>();

  private readonly service = inject(TemplatePreviewService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly notify = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly state = signal<PreviewViewState>({ status: 'loading' });
  protected readonly publishState = signal<PublishState>('idle');

  protected readonly viewStatus = computed(() => this.state().status);
  protected readonly preview = computed(() => {
    const s = this.state();
    return s.status === 'loaded' ? s.preview : null;
  });
  protected readonly errorMessage = computed(() => {
    const s = this.state();
    return s.status === 'error' ? s.message : FALLBACK_ERROR;
  });

  /** Visible sections in configured order (AC-2). */
  protected readonly sections = computed(() => {
    const p = this.preview();
    return p ? orderedVisibleSections(p.sections) : [];
  });

  /** A template is publishable when it has at least one section with fields. */
  protected readonly canPublish = computed(() => this.sections().some((s) => !sectionIsEmpty(s)));

  protected readonly dialogOpen = computed(() => this.publishState() !== 'idle' && this.publishState() !== 'published');
  protected readonly publishing = computed(() => this.publishState() === 'publishing');

  /** Polite live-region text announcing publish transitions to assistive tech. */
  protected readonly publishAnnouncement = computed(() => {
    switch (this.publishState()) {
      case 'publishing':
        return 'Publishing template…';
      case 'published':
        return 'Template published successfully.';
      case 'failed':
        return 'Publishing failed. Please try again.';
      default:
        return '';
    }
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.state.set({ status: 'loading' });
    this.service
      .getPreview(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (preview) => this.state.set({ status: 'loaded', preview }),
        error: () => this.state.set({ status: 'error', message: FALLBACK_ERROR }),
      });
  }

  /** Return to wherever the preview was opened from (library card or editor),
   *  falling back to the template list on a direct/deep-link load. */
  protected back(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 0) > 1) {
      this.location.back();
    } else {
      void this.router.navigate(['/templates']);
    }
  }

  protected close(): void {
    void this.router.navigate(['/templates']);
  }

  // --- Publish workflow ------------------------------------------------------
  protected requestPublish(): void {
    if (!this.canPublish()) {
      this.notify.warning('Cannot publish', 'Add at least one section with fields before publishing.');
      return;
    }
    this.publishState.set('confirming');
  }

  protected cancelPublish(): void {
    if (this.publishing()) {
      return;
    }
    this.publishState.set('idle');
  }

  protected confirmPublish(): void {
    this.publishState.set('publishing');
    this.service
      .publish(this.id())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.publishState.set('published');
          this.notify.success('Template published', 'The template is now available to authors.');
          void this.router.navigate(['/templates']);
        },
        error: () => {
          this.publishState.set('failed');
          this.notify.error('Publish failed', 'Something went wrong while publishing. Please try again.');
        },
      });
  }
}
