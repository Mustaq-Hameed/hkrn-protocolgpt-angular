import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { GenerationPipelineStore } from '../../stores/generation-pipeline.store';
import { GenerationPipelineComponent } from './generation-pipeline.component';

describe('GenerationPipelineComponent', () => {
  let fixture: ComponentFixture<GenerationPipelineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerationPipelineComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(GenerationPipelineComponent);
    fixture.detectChanges();
  });

  it('renders nothing when the pipeline is idle', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-pipe')).toBeNull();
  });

  it('shows the progress panel and items once the pipeline starts', () => {
    const store = TestBed.inject(GenerationPipelineStore);
    store.start([
      { id: '1.3.1', title: 'Study Rationale', sectionNumber: 1, sectionTitle: 'Introduction', status: 'queued' },
    ]);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-pipe')).not.toBeNull();
    expect(el.querySelector('.pgpt-pipe__title')?.textContent).toContain('Generating');
    expect(el.textContent).toContain('Study Rationale');
  });
});
