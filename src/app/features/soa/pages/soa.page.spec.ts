import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SoaPage } from './soa.page';

describe('SoaPage', () => {
  let fixture: ComponentFixture<SoaPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoaPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(SoaPage);
    fixture.detectChanges();
  });

  it('renders the grid, burden summary and footnotes', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('pgpt-soa-grid')).not.toBeNull();
    expect(el.querySelector('pgpt-visit-burden-summary')).not.toBeNull();
    expect(el.querySelector('pgpt-soa-footnote-panel')).not.toBeNull();
    expect(el.querySelectorAll('pgpt-soa-activity-row').length).toBe(22);
  });
});
