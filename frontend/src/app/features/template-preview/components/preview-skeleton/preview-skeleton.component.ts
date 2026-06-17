import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

/** Loading placeholder: section cards with field placeholders (AC loading-state). */
@Component({
  selector: 'pgpt-preview-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonLoaderComponent],
  templateUrl: './preview-skeleton.component.html',
  styleUrl: './preview-skeleton.component.scss',
})
export class PreviewSkeletonComponent {
  protected readonly sections = [0, 1];
  protected readonly fields = [0, 1, 2, 3];
}
