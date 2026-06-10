import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TemplateStore, CategoryFilter, NewTemplateInput } from '@stores/template.store';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { TemplateCardComponent } from '@shared/components/template-card/template-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { ProtocolTemplate } from '@shared/types/protocol.model';
import { TemplateCreateModalComponent } from '../components/template-create-modal/template-create-modal.component';

@Component({
  selector: 'pgpt-template-list-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    TemplateCardComponent,
    SkeletonLoaderComponent,
    TemplateCreateModalComponent,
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
  protected readonly creating = signal(false);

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

  protected use(template: ProtocolTemplate): void {
    this.notify.info('Using template', `${template.name} will seed a new protocol.`);
    // Carry the chosen template into the existing new-protocol route (no routing
    // architecture change — just a query param the create flow can read).
    void this.router.navigate(['/projects/new'], { queryParams: { template: template.id } });
  }

  protected openCreate(): void {
    this.creating.set(true);
  }

  protected onCreate(input: NewTemplateInput): void {
    const template = this.store.addTemplate(input);
    this.notify.success('Template added', `${template.name} is now in your library.`);
  }

  /** Add a template from an uploaded document (Word / PDF / text). */
  protected onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const baseName = file.name.replace(/\.[^./\\]+$/, '').trim() || 'Uploaded template';
    const template = this.store.addTemplate({
      name: baseName,
      description: `Uploaded protocol document (${file.name}).`,
      category: 'General',
      phase: 'Phase III',
      sectionCount: 15,
      version: '1.0',
    });
    this.notify.success('Template uploaded', `${template.name} was added to your library.`);
    input.value = ''; // allow re-uploading the same file
  }
}
