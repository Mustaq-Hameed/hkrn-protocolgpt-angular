import { ChangeDetectionStrategy, Component, OnInit, effect, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { ProjectStore } from '@stores/project.store';
import { TemplateStore } from '@stores/template.store';
import { AuthoringStore } from '@features/authoring/stores/authoring.store';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { BreadcrumbItem } from '@shared/types/breadcrumb.model';
import { ProtocolPhase } from '@shared/types/protocol.model';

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
    { label: 'Projects', route: '/projects' },
    { label: 'New protocol' },
  ];

  // The create form collects the study setup (anchor inputs). Mandatory = the
  // BRD anchors: investigational drug, indication, phase (+ a study title).
  protected readonly form = new FormGroup({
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

  constructor() {
    // Prefill the title from the chosen template (when arriving from Templates).
    effect(() => {
      const id = this.template();
      if (!id) {
        return;
      }
      const tpl = this.templates.templates().find((t) => t.id === id);
      if (tpl && this.form.controls.title.value.trim().length === 0) {
        this.form.controls.title.setValue(tpl.name);
      }
    });
  }

  ngOnInit(): void {
    if (this.template() && !this.templates.loaded()) {
      this.templates.load();
    }
  }

  protected invalid(control: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.dirty || c.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const v = this.form.getRawValue();

    const project = this.projects.addProject({
      title: v.title,
      indication: v.indication,
      therapeuticArea: v.therapeuticArea,
      phase: v.phase,
      sponsor: v.sponsor,
      templateId: this.template(),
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
    this.authoring.createStructure();
    this.authoring.setActive(FIRST_PROTOCOL_SECTION);

    this.notify.success('Protocol created', `${project.title} is ready — generate any section.`);
    void this.router.navigate(['/protocol-studio', project.id]);
  }

  protected cancel(): void {
    void this.router.navigate(['/projects']);
  }
}
