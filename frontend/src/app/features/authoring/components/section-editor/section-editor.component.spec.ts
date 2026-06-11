import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthoringStore } from '../../stores/authoring.store';
import { ProtocolAiStore } from '../../stores/protocol-ai.store';
import { RecommendationStore } from '../../stores/recommendation.store';
import { ProtocolExportService } from '../../services/protocol-export.service';
import { SectionEditorComponent } from './section-editor.component';

const AUTO_RESP = {
  status: 'SUCCESS',
  drafted_text: 'Generated draft.',
  recommendations: { recommendations: [{ value: 'A' }, { value: 'B' }] },
};

describe('SectionEditorComponent', () => {
  let fixture: ComponentFixture<SectionEditorComponent>;
  let authoring: InstanceType<typeof AuthoringStore>;
  let ai: InstanceType<typeof ProtocolAiStore>;
  let recommendations: InstanceType<typeof RecommendationStore>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionEditorComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    authoring = TestBed.inject(AuthoringStore);
    ai = TestBed.inject(ProtocolAiStore);
    recommendations = TestBed.inject(RecommendationStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  const flushAuto = (): void =>
    httpMock.expectOne((r) => r.url.endsWith('/generation/ui/auto-generate')).flush(AUTO_RESP);

  function render(): void {
    fixture = TestBed.createComponent(SectionEditorComponent);
    fixture.detectChanges();
  }

  it('renders one editor per subsection with Generate (no field editors)', () => {
    authoring.setActive('s1');
    render();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-section-editor__title')?.textContent).toContain('Introduction');
    const actions = el.querySelector('.pgpt-section-editor__leaf-actions');
    expect(actions?.textContent).toContain('Generate');
    expect(el.querySelectorAll('pgpt-rich-text-editor').length).toBeGreaterThan(0);
    expect(el.querySelector('pgpt-field-renderer')).toBeNull();
  });

  it('Generate triggers backend generation for the subsection and scopes the chat', () => {
    authoring.setActive('s1');
    render();
    fixture.nativeElement.querySelector('.pgpt-section-editor__leaf-actions .pgpt-btn--secondary').click();
    expect(recommendations.subsectionId()).toBe('1.1.1');
    expect(recommendations.generating()).toBe(true);
    expect(ai.scopedSubsectionId()).toBe('1.1.1');
    flushAuto(); // settle the backend call
  });

  it('footer Next moves to the following section', () => {
    authoring.setActive('s1');
    render();
    const footer: HTMLElement = fixture.nativeElement.querySelector('.pgpt-section-editor__footer');
    const next = footer.querySelectorAll('button')[2];
    next.click();
    expect(authoring.activeSectionId()).toBe('s2');
  });

  it('footer Reset clears the section content', () => {
    authoring.setActive('s1');
    recommendations.generate('1.1.1');
    flushAuto();
    expect(authoring.values()['1.1.1']).toBeDefined();
    render();
    fixture.nativeElement.querySelector('.pgpt-section-editor__reset').click();
    expect(authoring.values()['1.1.1']).toBeUndefined();
  });

  it('the last section sends to draft and reveals export options', () => {
    authoring.setActive('s15'); // References — the final section
    render();
    const footer: HTMLElement = fixture.nativeElement.querySelector('.pgpt-section-editor__footer');
    expect(footer.textContent).toContain('Send to Draft');
    footer.querySelector<HTMLButtonElement>('.pgpt-btn--primary')?.click();
    fixture.detectChanges();
    expect(authoring.sentToDraft()).toBe(true);
    const complete: HTMLElement = fixture.nativeElement.querySelector('.pgpt-section-editor__complete');
    expect(complete).not.toBeNull();
    expect(complete.textContent).toContain('Export to PDF');
    expect(complete.textContent).toContain('Export to Word');
  });

  it('the SoA section generates an AI-suggested schedule', () => {
    authoring.setActive('s8'); // Study Assessments → 8.1 Schedule of Activities
    render();
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.pgpt-section-editor__soa-head .pgpt-btn');
    expect(btn).not.toBeNull();
    btn.click();
    httpMock
      .expectOne((r) => r.url.endsWith('/generation/ui/generate-soa'))
      .flush({ status: 'SUCCESS', soa: 'AI SoA — BCVA, FAF, OCT, dark adaptometry.' });
    fixture.detectChanges();
    const panel: HTMLElement = fixture.nativeElement.querySelector('.pgpt-section-editor__soa-suggestion');
    expect(panel).not.toBeNull();
    expect(panel.textContent).toContain('BCVA');
  });

  it('export buttons call the export service', () => {
    const exporter = TestBed.inject(ProtocolExportService);
    const pdf = spyOn(exporter, 'exportPdf');
    const word = spyOn(exporter, 'exportWord');
    authoring.setActive('s15');
    authoring.sendToDraft();
    render();
    const complete: HTMLElement = fixture.nativeElement.querySelector('.pgpt-section-editor__complete');
    complete.querySelector<HTMLButtonElement>('.pgpt-btn--primary')?.click();
    complete.querySelector<HTMLButtonElement>('.pgpt-btn--secondary')?.click();
    expect(pdf).toHaveBeenCalled();
    expect(word).toHaveBeenCalled();
  });
});
