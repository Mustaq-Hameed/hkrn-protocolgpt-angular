import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProjectStore, ProjectStatusFilter } from '@stores/project.store';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ProjectCardComponent } from '@shared/components/project-card/project-card.component';
import { SearchBarComponent } from '@shared/components/search-bar/search-bar.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { Project } from '@shared/types/protocol.model';

type ViewMode = 'grid' | 'list';
type SortKey = 'updated' | 'progress' | 'title';

interface FilterChip {
  readonly value: ProjectStatusFilter;
  readonly label: string;
}

@Component({
  selector: 'pgpt-project-list-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    PageHeaderComponent,
    ProjectCardComponent,
    SearchBarComponent,
    EmptyStateComponent,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './project-list.page.html',
  styleUrl: './project-list.page.scss',
})
export class ProjectListPage implements OnInit {
  private readonly store = inject(ProjectStore);
  private readonly router = inject(Router);

  protected readonly loading = this.store.loading;
  protected readonly query = signal('');
  protected readonly view = signal<ViewMode>('grid');
  protected readonly sort = signal<SortKey>('updated');

  protected readonly filters: readonly FilterChip[] = [
    { value: 'all', label: 'All' },
    { value: 'draft', label: 'Draft' },
    { value: 'in_review', label: 'In Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'revoked', label: 'Revoked' },
  ];

  protected readonly activeFilter = this.store.statusFilter;

  protected readonly results = computed<readonly Project[]>(() => {
    const sorted = [...this.store.filtered()];
    const key = this.sort();
    sorted.sort((a, b) => {
      if (key === 'progress') {
        return b.progress - a.progress;
      }
      if (key === 'title') {
        return a.title.localeCompare(b.title);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    return sorted;
  });

  ngOnInit(): void {
    if (!this.store.loaded()) {
      this.store.load();
    }
  }

  protected onQuery(value: string): void {
    this.query.set(value);
    this.store.setQuery(value);
  }

  protected setFilter(value: ProjectStatusFilter): void {
    this.store.setStatusFilter(value);
  }

  protected setSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortKey);
  }

  protected open(project: Project): void {
    void this.router.navigate(['/protocol-studio', project.id]);
  }
}
