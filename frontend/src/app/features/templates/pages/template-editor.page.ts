import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TemplateStore } from '@stores/template.store';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { BreadcrumbItem } from '@shared/types/breadcrumb.model';

const OUTLINE = [
  'Synopsis',
  'Objectives',
  'Study Design',
  'Population',
  'Endpoints',
  'Statistics',
  'Safety',
  'Ethics',
] as const;

@Component({
  selector: 'pgpt-template-editor-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, RouterLink],
  templateUrl: './template-editor.page.html',
  styleUrl: './template-editor.page.scss',
})
export class TemplateEditorPage implements OnInit {
  /** Bound from the `:id` route param (withComponentInputBinding). */
  readonly id = input.required<string>();

  private readonly store = inject(TemplateStore);
  private readonly notify = inject(NotificationService);

  protected readonly outline = OUTLINE;
  protected readonly activeSection = signal<string>(OUTLINE[0]);

  protected readonly template = computed(
    () => this.store.templates().find((t) => t.id === this.id()) ?? null,
  );

  protected readonly crumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: 'Templates', route: '/templates' },
    { label: this.template()?.name ?? 'Template' },
  ]);

  ngOnInit(): void {
    if (!this.store.loaded()) {
      this.store.load();
    }
  }

  protected select(section: string): void {
    this.activeSection.set(section);
  }

  protected save(): void {
    this.notify.success('Template saved', 'Your changes to the section guidance were saved.');
  }
}
