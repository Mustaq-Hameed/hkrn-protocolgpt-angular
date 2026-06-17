import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { VersionIndicatorComponent } from '@shared/components/version-indicator/version-indicator.component';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';
import { PreviewTemplateStatus } from '../../models/template-preview.model';

/**
 * Sticky preview header (AC-1 / UI-UX header): template name, status, version and
 * last-updated, with Back / Publish / Close actions. Purely presentational — it
 * emits intents; the page owns navigation and publish behaviour.
 */
@Component({
  selector: 'pgpt-preview-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusBadgeComponent, VersionIndicatorComponent, RelativeDatePipe],
  templateUrl: './preview-header.component.html',
  styleUrl: './preview-header.component.scss',
})
export class PreviewHeaderComponent {
  readonly name = input.required<string>();
  readonly status = input.required<PreviewTemplateStatus>();
  readonly version = input.required<string>();
  readonly updatedAt = input.required<string>();
  readonly publishing = input<boolean>(false);

  readonly back = output<void>();
  readonly publish = output<void>();
  readonly closePreview = output<void>();

  protected readonly isDraft = computed(() => this.status() !== 'approved');
}
