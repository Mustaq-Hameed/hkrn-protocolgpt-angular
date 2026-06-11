import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyStateComponent } from './empty-state.component';

describe('EmptyStateComponent', () => {
  let fixture: ComponentFixture<EmptyStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EmptyStateComponent] }).compileComponents();
    fixture = TestBed.createComponent(EmptyStateComponent);
  });

  it('renders heading and optional description', () => {
    fixture.componentRef.setInput('heading', 'No projects yet');
    fixture.componentRef.setInput('description', 'Create your first protocol.');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-empty__heading').textContent).toContain(
      'No projects yet',
    );
    expect(fixture.nativeElement.querySelector('.pgpt-empty__description').textContent).toContain(
      'Create your first protocol.',
    );
  });
});
