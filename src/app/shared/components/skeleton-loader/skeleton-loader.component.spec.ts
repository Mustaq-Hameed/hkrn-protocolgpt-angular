import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonLoaderComponent } from './skeleton-loader.component';

describe('SkeletonLoaderComponent', () => {
  let fixture: ComponentFixture<SkeletonLoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SkeletonLoaderComponent] }).compileComponents();
    fixture = TestBed.createComponent(SkeletonLoaderComponent);
  });

  it('renders the requested number of placeholders with the variant class', () => {
    fixture.componentRef.setInput('count', 3);
    fixture.componentRef.setInput('variant', 'card');
    fixture.detectChanges();
    const nodes = fixture.nativeElement.querySelectorAll('.pgpt-skeleton--card');
    expect(nodes.length).toBe(3);
  });
});
