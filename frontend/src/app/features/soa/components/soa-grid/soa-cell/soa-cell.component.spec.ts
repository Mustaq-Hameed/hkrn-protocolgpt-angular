import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoaCellComponent } from './soa-cell.component';

describe('SoaCellComponent', () => {
  let fixture: ComponentFixture<SoaCellComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SoaCellComponent] }).compileComponents();
    fixture = TestBed.createComponent(SoaCellComponent);
  });

  it('reflects scheduled state via aria-pressed and modifier', () => {
    fixture.componentRef.setInput('scheduled', true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.pgpt-soa-cell');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.classList).toContain('pgpt-soa-cell--on');
  });

  it('emits toggle on click', () => {
    fixture.detectChanges();
    let toggled = 0;
    fixture.componentInstance.toggled.subscribe(() => (toggled += 1));
    fixture.nativeElement.querySelector('.pgpt-soa-cell').click();
    expect(toggled).toBe(1);
  });
});
