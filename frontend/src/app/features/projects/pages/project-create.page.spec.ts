import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { ProjectStore } from '@stores/project.store';
import { AuthoringStore } from '@features/authoring/stores/authoring.store';
import { ProjectCreatePage } from './project-create.page';

describe('ProjectCreatePage', () => {
  let fixture: ComponentFixture<ProjectCreatePage>;

  beforeEach(async () => {
    localStorage.removeItem('pgpt.projects.custom');
    await TestBed.configureTestingModule({
      imports: [ProjectCreatePage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ProjectCreatePage);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.removeItem('pgpt.projects.custom'));

  it('does not submit when the mandatory anchors are missing', () => {
    const nav = spyOn(TestBed.inject(Router), 'navigate');
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    expect(nav).not.toHaveBeenCalled();
  });

  it('creates the project, seeds Study Information, unlocks sections and opens the studio', () => {
    const nav = spyOn(TestBed.inject(Router), 'navigate');
    const projects = TestBed.inject(ProjectStore);
    const authoring = TestBed.inject(AuthoringStore);
    fixture.componentInstance['form'].setValue({
      templateId: '',
      title: 'Adjuvant Olaparib in Pancreatic Carcinoma',
      productName: 'Olaparib',
      indication: 'Pancreatic Carcinoma',
      phase: 'Phase III',
      therapeuticArea: 'Oncology',
      sponsor: 'Karithera',
    });
    fixture.componentInstance['toggleReviewer']('rv-mara'); // reviewers are mandatory
    fixture.nativeElement.querySelector('button[type="submit"]').click();

    // Project created (code auto-generated).
    expect(projects.projects().some((p) => p.title === 'Adjuvant Olaparib in Pancreatic Carcinoma')).toBe(true);
    // Study Information anchors seeded from the form.
    expect(authoring.values()['si.indication']).toBe('Pancreatic Carcinoma');
    expect(authoring.values()['si.productName']).toBe('Olaparib');
    expect(authoring.values()['si.studyPhase']).toBe('Phase 3');
    // Structure unlocked + studio opened.
    expect(authoring.structureCreated()).toBe(true);
    expect(nav).toHaveBeenCalledWith(
      ['/protocol-studio', jasmine.any(String)],
      { queryParams: { generate: 1 } },
    );
  });
});
