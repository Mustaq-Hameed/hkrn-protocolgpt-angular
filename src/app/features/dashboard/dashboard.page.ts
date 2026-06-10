import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ProjectStore } from '@stores/project.store';
import { ProjectCardComponent } from '@shared/components/project-card/project-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { Project } from '@shared/types/protocol.model';

interface StatCard {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
}

@Component({
  selector: 'pgpt-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ProjectCardComponent, SkeletonLoaderComponent],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage implements OnInit {
  private readonly store = inject(ProjectStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = this.store.loading;
  protected readonly projects = this.store.projects;

  protected readonly firstName = computed(() => this.auth.currentUser()?.firstName ?? 'there');

  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    if (hour < 18) {
      return 'Good afternoon';
    }
    return 'Good evening';
  });

  protected readonly stats = computed<readonly StatCard[]>(() => {
    const s = this.store.stats();
    return [
      { label: 'Active protocols', value: String(s.total), hint: 'across the workspace' },
      { label: 'In review', value: String(s.inReview), hint: 'awaiting approval' },
      { label: 'Approved', value: String(s.approved), hint: 'signed & locked' },
      { label: 'Avg. completion', value: `${s.avgProgress}%`, hint: 'all protocols' },
    ];
  });

  protected readonly recent = computed(() =>
    [...this.projects()]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 6),
  );

  protected readonly continueWorking = computed(() =>
    this.projects()
      .filter((p) => p.status !== 'approved')
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 3),
  );

  ngOnInit(): void {
    if (!this.store.loaded()) {
      this.store.load();
    }
  }

  protected openProject(project: Project): void {
    void this.router.navigate(['/protocol-studio', project.id]);
  }
}
