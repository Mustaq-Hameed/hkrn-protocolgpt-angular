import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SkeletonVariant = 'line' | 'block' | 'card' | 'avatar';

/** Shimmering content placeholder shown while data loads. */
@Component({
  selector: 'pgpt-skeleton-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skeleton-loader.component.html',
  styleUrl: './skeleton-loader.component.scss',
  host: { role: 'status', 'aria-busy': 'true', 'aria-label': 'Loading' },
})
export class SkeletonLoaderComponent {
  readonly variant = input<SkeletonVariant>('line');
  readonly count = input<number>(1);
  /** Optional explicit width (e.g. '60%', '120px'). */
  readonly width = input<string>();

  protected readonly items = computed(() =>
    Array.from({ length: Math.max(1, this.count()) }, (_, i) => i),
  );
}
