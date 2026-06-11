import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectStore } from '@stores/project.store';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchBarComponent } from '@shared/components/search-bar/search-bar.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { Project } from '@shared/types/protocol.model';

interface CousinAxis {
  readonly key: string;
  readonly label: string;
}

@Component({
  selector: 'pgpt-search-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, SearchBarComponent, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './search.page.html',
  styleUrl: './search.page.scss',
})
export class SearchPage implements OnInit {
  private readonly store = inject(ProjectStore);
  private readonly router = inject(Router);

  protected readonly query = signal('');

  /** Cousin-disease discovery axes (ARCH.md §3.1 axis tokens). */
  protected readonly axes: readonly CousinAxis[] = [
    { key: 'genetic', label: 'Genetic' },
    { key: 'anatomical', label: 'Anatomical' },
    { key: 'mechanism', label: 'Mechanism' },
    { key: 'drug-class', label: 'Drug class' },
    { key: 'endpoint', label: 'Endpoint' },
    { key: 'regulatory', label: 'Regulatory' },
    { key: 'demographic', label: 'Demographic' },
  ];

  protected readonly results = computed<readonly Project[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (q.length === 0) {
      return [];
    }
    return this.store.projects().filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.indication.toLowerCase().includes(q) ||
        p.therapeuticArea.toLowerCase().includes(q),
    );
  });

  ngOnInit(): void {
    if (!this.store.loaded()) {
      this.store.load();
    }
  }

  protected open(project: Project): void {
    void this.router.navigate(['/protocol-studio', project.id]);
  }
}
