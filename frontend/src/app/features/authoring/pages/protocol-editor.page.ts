import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectStore } from '@stores/project.store';
import { ProtocolPhase } from '@shared/types/protocol.model';
import { SoaService } from '@features/soa/services/soa.service';
import { VersionIndicatorComponent } from '@shared/components/version-indicator/version-indicator.component';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';
import { SectionNavComponent } from '../components/section-nav/section-nav.component';
import { SectionEditorComponent } from '../components/section-editor/section-editor.component';
import { RecommendationPanelComponent } from '../components/recommendation-panel/recommendation-panel.component';
import { GenerationPipelineComponent } from '../components/generation-pipeline/generation-pipeline.component';
import { sectionHasRecommendations } from '../data/recommendation-sections.data';
import { flattenSubsections } from '../models/protocol-template.model';
import { AuthoringStore } from '../stores/authoring.store';
import { GenerationPipelineStore, PipelineItem } from '../stores/generation-pipeline.store';

const DEFAULT_PROJECT = 'p-1';

/** Study-Information phase value for each Project phase (matches the create form). */
const SI_PHASE: Record<ProtocolPhase, string> = {
  'Phase I': 'Phase 1',
  'Phase I/II': 'Phase 1/2',
  'Phase II': 'Phase 2',
  'Phase III': 'Phase 3',
  'Phase IV': 'Phase 4',
};

/**
 * Protocol Studio — document-first editor. Content is authored one subsection at
 * a time (per-subsection Generate / Ask AI). The AI recommendation + chat panel
 * is docked on the right for the protocol sections only; Study Information is an
 * inputs-only form, so the right panel is hidden there.
 */
@Component({
  selector: 'pgpt-protocol-editor-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    VersionIndicatorComponent,
    RelativeDatePipe,
    SectionNavComponent,
    SectionEditorComponent,
    RecommendationPanelComponent,
    GenerationPipelineComponent,
  ],
  templateUrl: './protocol-editor.page.html',
  styleUrl: './protocol-editor.page.scss',
})
export class ProtocolEditorPage implements OnInit {
  readonly projectId = input<string>();
  /** `?generate=1` (set by the create flow) auto-starts the generation pipeline. */
  readonly generate = input<string>();

  private readonly store = inject(AuthoringStore);
  private readonly projects = inject(ProjectStore);
  private readonly soa = inject(SoaService);
  private readonly pipeline = inject(GenerationPipelineStore);

  protected readonly navItems = this.store.navItems;
  protected readonly activeSectionId = this.store.activeSectionId;
  protected readonly structureCreated = this.store.structureCreated;
  protected readonly version = this.store.version;
  protected readonly dirty = this.store.dirty;
  protected readonly saving = this.store.saving;
  protected readonly lastSavedAt = this.store.lastSavedAt;
  protected readonly navCollapsed = signal(false);

  protected readonly project = computed(() => {
    const id = this.projectId() ?? DEFAULT_PROJECT;
    return this.projects.projects().find((p) => p.id === id) ?? null;
  });
  protected readonly projectName = computed(() => this.project()?.title ?? 'Untitled protocol');
  protected readonly isDraftVersion = computed(() => this.store.progress() < 100);

  constructor() {
    // Seed Study Information from the project record so the export title page is
    // populated even when a project is reopened in a fresh session (fills blanks
    // only — create-form input and author edits are preserved).
    effect(() => {
      const p = this.project();
      if (!p) {
        return;
      }
      this.store.seedStudyInfo({
        'si.protocolTitle': p.title,
        'si.indication': p.indication,
        'si.studyPhase': SI_PHASE[p.phase] ?? p.phase,
        'si.therapeuticArea': p.therapeuticArea,
        'si.sponsor': p.sponsor,
      });
    });
  }

  // The recommendation panel is shown only for protocol sections that contain
  // decision-making subsections. Study Information (inputs form) and fully
  // descriptive sections (e.g. Ethics, Data Handling, References) hide it.
  protected readonly showRecommendations = computed(() => {
    const section = this.store.activeSection();
    return !!section && section.group !== 'front-matter' && sectionHasRecommendations(section);
  });

  // nav · editor · (right panel — only for protocol sections).
  protected readonly gridColumns = computed(() => {
    const nav = this.navCollapsed() ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-nav-width)';
    return this.showRecommendations() ? `${nav} minmax(0, 1fr) 380px` : `${nav} minmax(0, 1fr)`;
  });

  ngOnInit(): void {
    if (!this.projects.loaded()) {
      this.projects.load();
    }
    if (!this.soa.loaded()) {
      this.soa.load();
    }
    // Arriving from "New protocol" (?generate=1) → auto-draft the whole protocol.
    if (this.generate() === '1' && !this.pipeline.hasItems()) {
      this.autoGenerate();
    }
  }

  /** Draft every subsection in the background (live pipeline). */
  private autoGenerate(): void {
    if (this.pipeline.running()) {
      return;
    }
    this.store.createStructure();
    const items: PipelineItem[] = [];
    for (const section of this.store.sections()) {
      if (section.group === 'front-matter') {
        continue;
      }
      for (const leaf of flattenSubsections(section.subsections)) {
        if (leaf.embed === 'soa') {
          continue;
        }
        items.push({
          id: leaf.id,
          title: leaf.title ?? '',
          sectionNumber: section.number ?? 0,
          sectionTitle: section.title,
          status: 'queued',
        });
      }
    }
    this.pipeline.start(items);
  }

  protected onSelect(id: string): void {
    // Protocol sections stay locked until the structure is created; Study
    // Information (front matter) is always reachable.
    if (!this.structureCreated()) {
      const item = this.navItems().find((i) => i.id === id);
      if (item && item.group !== 'front-matter') {
        return;
      }
    }
    this.store.setActive(id);
  }

  protected onToggleNav(): void {
    this.navCollapsed.update((collapsed) => !collapsed);
  }
}
