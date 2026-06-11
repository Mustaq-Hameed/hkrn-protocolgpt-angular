import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AnyStatus, statusMeta } from '@shared/utils/status.util';

/** Pill badge that color-codes any protocol/section status (ARCH.md §3.1). */
@Component({
  selector: 'pgpt-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  readonly status = input.required<AnyStatus>();
  /** Show an animated dot (used for the live 'generating' state). */
  readonly pulse = input<boolean>(false);

  protected readonly meta = computed(() => statusMeta(this.status()));
}
