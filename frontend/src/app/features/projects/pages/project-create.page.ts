import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { ProjectStore } from '@stores/project.store';
import { TemplateStore } from '@stores/template.store';
import { AuthoringStore } from '@features/authoring/stores/authoring.store';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { BreadcrumbItem } from '@shared/types/breadcrumb.model';
import { ProtocolPhase } from '@shared/types/protocol.model';
import { REVIEWERS } from '@shared/data/reviewers.data';

const FIRST_PROTOCOL_SECTION = 's1';

/** Study-Information phase value for each Project phase (anchor input). */
const SI_PHASE: Record<ProtocolPhase, string> = {
  'Phase I': 'Phase 1',
  'Phase I/II': 'Phase 1/2',
  'Phase II': 'Phase 2',
  'Phase III': 'Phase 3',
  'Phase IV': 'Phase 4',
};

@Component({
  selector: 'pgpt-project-create-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, PageHeaderComponent],
  templateUrl: './project-create.page.html',
  styleUrl: './project-create.page.scss',
})
export class ProjectCreatePage implements OnInit {
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);
  private readonly projects = inject(ProjectStore);
  private readonly templates = inject(TemplateStore);
  private readonly authoring = inject(AuthoringStore);

  /** Template id passed from the Templates page (?template=...). */
  readonly template = input<string>();

  protected readonly submitting = signal(false);
  protected readonly phases: readonly ProtocolPhase[] = [
    'Phase I',
    'Phase I/II',
    'Phase II',
    'Phase III',
    'Phase IV',
  ];

  protected readonly crumbs: readonly BreadcrumbItem[] = [
    { label: 'Protocols', route: '/projects' },
    { label: 'New protocol' },
  ];

  /** Available templates to start from (the same source as the Templates library). */
  protected readonly templateOptions = this.templates.templates;

  /** SMEs chosen here are who "Review" routes the protocol to. */
  protected readonly reviewerOptions = REVIEWERS;
  protected readonly selectedReviewers = signal<readonly string[]>([]);
  protected readonly reviewersOpen = signal(false);
  private readonly submitAttempted = signal(false);

  /** The selected SME objects (chips shown in the trigger). */
  protected readonly selectedItems = computed(() =>
    this.reviewerOptions.filter((r) => this.selectedReviewers().includes(r.id)),
  );
  /** SMEs are mandatory — flagged once a submit is attempted. */
  protected readonly reviewersInvalid = computed(
    () => this.submitAttempted() && this.selectedReviewers().length === 0,
  );

  protected toggleReviewers(): void {
    this.reviewersOpen.update((open) => !open);
  }

  protected closeReviewers(): void {
    this.reviewersOpen.set(false);
  }

  protected toggleReviewer(id: string): void {
    this.selectedReviewers.update((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  }

  protected removeSelected(id: string, event: Event): void {
    event.stopPropagation();
    this.selectedReviewers.update((list) => list.filter((x) => x !== id));
  }

  protected isReviewer(id: string): boolean {
    return this.selectedReviewers().includes(id);
  }

  // The create form collects the study setup (anchor inputs). Mandatory = the
  // BRD anchors: investigational drug, indication, phase (+ a study title).
  // `templateId` is the single starting point — preselected when arriving from
  // the Templates page, or chosen here (blank = standard structure).
  protected readonly form = new FormGroup({
    templateId: new FormControl('', { nonNullable: true }),
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    productName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    indication: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    phase: new FormControl<ProtocolPhase>('Phase II', { nonNullable: true, validators: [Validators.required] }),
    therapeuticArea: new FormControl('', { nonNullable: true }),
    sponsor: new FormControl('', { nonNullable: true }),
  });

  /** Reactive view of the selected template (drives the "Starting from" banner). */
  private readonly selectedId = toSignal(this.form.controls.templateId.valueChanges, {
    initialValue: this.form.controls.templateId.value,
  });
  protected readonly selectedTemplate = computed(
    () => this.templateOptions().find((t) => t.id === this.selectedId()) ?? null,
  );

  constructor() {
    // Arriving from Templates (?template=…): preselect it and prefill the title.
    effect(() => {
      const id = this.template();
      if (!id) {
        return;
      }
      if (this.form.controls.templateId.value === '') {
        this.form.controls.templateId.setValue(id);
      }
      const tpl = this.templates.templates().find((t) => t.id === id);
      if (tpl && this.form.controls.title.value.trim().length === 0) {
        this.form.controls.title.setValue(tpl.name);
      }
    });
  }

  ngOnInit(): void {
    if (!this.templates.loaded()) {
      this.templates.load();
    }
  }

  /** Prefill the study title from a manually chosen template (when title is blank). */
  protected onTemplateChange(): void {
    const tpl = this.templateOptions().find((t) => t.id === this.form.controls.templateId.value);
    if (tpl && this.form.controls.title.value.trim().length === 0) {
      this.form.controls.title.setValue(tpl.name);
    }
  }

  protected invalid(control: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.dirty || c.touched);
  }

  protected submit(): void {
    this.submitAttempted.set(true);
    if (this.form.invalid || this.selectedReviewers().length === 0) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const v = this.form.getRawValue();
    const templateId = v.templateId.trim().length > 0 ? v.templateId : undefined;

    const project = this.projects.addProject({
      title: v.title,
      indication: v.indication,
      therapeuticArea: v.therapeuticArea,
      phase: v.phase,
      sponsor: v.sponsor,
      templateId,
    });

    // The create form IS the Study Information for the template flow — seed the
    // anchor inputs so section generation can run immediately, then unlock the
    // protocol structure and open the studio.
    this.authoring.setValue('si.protocolTitle', v.title);
    this.authoring.setValue('si.productName', v.productName);
    this.authoring.setValue('si.indication', v.indication);
    this.authoring.setValue('si.studyPhase', SI_PHASE[v.phase]);
    if (v.therapeuticArea.trim().length > 0) {
      this.authoring.setValue('si.therapeuticArea', v.therapeuticArea);
    }
    if (v.sponsor.trim().length > 0) {
      this.authoring.setValue('si.sponsor', v.sponsor);
    }
    // Capture review routing — the chosen SMEs are who "Review" sends it to.
    const smes = REVIEWERS.filter((r) => this.selectedReviewers().includes(r.id));
    this.authoring.setReviewAssignment(smes[0] ?? null, smes);

    this.authoring.createStructure();
    this.authoring.setActive(FIRST_PROTOCOL_SECTION);

    this.notify.success('Protocol created', `${project.title} — drafting your protocol now.`);
    // `generate=1` tells the studio to auto-draft every subsection on arrival.
    void this.router.navigate(['/protocol-studio', project.id], { queryParams: { generate: 1 } });
  }

  protected cancel(): void {
    void this.router.navigate(['/projects']);
  }
}
