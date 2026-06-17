import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviewSkeletonComponent } from './preview-skeleton.component';

describe('PreviewSkeletonComponent', () => {
  let fixture: ComponentFixture<PreviewSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PreviewSkeletonComponent] }).compileComponents();
    fixture = TestBed.createComponent(PreviewSkeletonComponent);
    fixture.detectChanges();
  });

  it('renders section + field skeleton placeholders', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.pgpt-pskel__section').length).toBe(2);
    expect(el.querySelectorAll('pgpt-skeleton-loader').length).toBeGreaterThan(4);
  });
});
