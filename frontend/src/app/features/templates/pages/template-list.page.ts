import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { A11yModule } from '@angular/cdk/a11y';
import { TemplateStore, CategoryFilter } from '@stores/template.store';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { TemplateCardComponent } from '@shared/components/template-card/template-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { ProtocolTemplate } from '@shared/types/protocol.model';

@Component({
  selector: 'pgpt-template-list-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    A11yModule,
    PageHeaderComponent,
    TemplateCardComponent,
    SkeletonLoaderComponent,
  ],
  templateUrl: './template-list.page.html',
  styleUrl: './template-list.page.scss',
})
export class TemplateListPage implements OnInit {
  private readonly store = inject(TemplateStore);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  protected readonly loading = this.store.loading;
  protected readonly featured = this.store.featured;
  protected readonly filtered = this.store.filtered;
  protected readonly activeCategory = this.store.category;

  /** Template pending deletion (drives the confirm dialog). */
  protected readonly pendingDelete = signal<ProtocolTemplate | null>(null);

  protected readonly categoryChips = computed<readonly CategoryFilter[]>(() => [
    'all',
    ...this.store.categories(),
  ]);

  ngOnInit(): void {
    if (!this.store.loaded()) {
      this.store.load();
    }
  }

  protected setCategory(category: CategoryFilter): void {
    this.store.setCategory(category);
  }

  /** Open the read-only preview (AC-1) so authors can review the full template
   *  before committing — navigates to the dedicated, non-editable preview route. */
  protected preview(template: ProtocolTemplate): void {
    void this.router.navigate(['/templates', template.id, 'preview']);
  }

  protected openCreate(): void {
    void this.router.navigate(['/templates/new']);
  }

  /** Ask for confirmation before deleting a user-created template. */
  protected requestDelete(template: ProtocolTemplate): void {
    this.pendingDelete.set(template);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  protected confirmDelete(): void {
    const template = this.pendingDelete();
    if (!template) {
      return;
    }
    this.store.removeTemplate(template.id);
    this.notify.success('Template deleted', `${template.name} was removed from your library.`);
    this.pendingDelete.set(null);
  }
}
