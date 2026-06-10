import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { BreadcrumbItem } from '@shared/types/breadcrumb.model';

/**
 * Standard page heading block: optional breadcrumb + eyebrow, title, description,
 * and a projected `[actions]` slot for page-level buttons.
 */
@Component({
  selector: 'pgpt-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BreadcrumbComponent],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
})
export class PageHeaderComponent {
  readonly breadcrumbs = input<readonly BreadcrumbItem[]>();
  readonly eyebrow = input<string>();
  readonly heading = input.required<string>();
  readonly description = input<string>();
}
