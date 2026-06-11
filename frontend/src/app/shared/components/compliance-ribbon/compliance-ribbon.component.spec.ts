import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComplianceRibbonComponent } from './compliance-ribbon.component';

describe('ComplianceRibbonComponent', () => {
  let fixture: ComponentFixture<ComplianceRibbonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplianceRibbonComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ComplianceRibbonComponent);
  });

  it('renders the default regulatory standards', () => {
    fixture.detectChanges();
    const chips = Array.from(
      fixture.nativeElement.querySelectorAll('.pgpt-ribbon__chip'),
    ).map((c) => (c as HTMLElement).textContent?.trim());
    expect(chips).toEqual(['21 CFR Part 11', 'GDPR', 'ICH E6(R3)']);
  });
});
