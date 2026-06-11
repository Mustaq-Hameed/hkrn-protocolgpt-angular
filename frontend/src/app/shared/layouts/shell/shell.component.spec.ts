import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LayoutService } from '@core/services/layout.service';
import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
  let fixture: ComponentFixture<ShellComponent>;
  let layout: LayoutService;

  beforeEach(async () => {
    localStorage.removeItem('pgpt.sidebar.collapsed');
    await TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ShellComponent);
    layout = TestBed.inject(LayoutService);
    fixture.detectChanges();
  });

  it('composes sidebar, topbar and a routed main region', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('pgpt-sidebar')).not.toBeNull();
    expect(el.querySelector('pgpt-topbar')).not.toBeNull();
    expect(el.querySelector('#pgpt-main router-outlet')).not.toBeNull();
    expect(el.querySelector('.pgpt-skip-link')).not.toBeNull();
  });

  it('reflects the layout service collapse state', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-shell--collapsed')).toBeNull();
    layout.toggleSidebar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-shell--collapsed')).not.toBeNull();
  });

  it('opens a dismissible mobile drawer scrim', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-shell__scrim')).toBeNull();
    fixture.nativeElement.querySelector('pgpt-topbar .pgpt-topbar__menu').click();
    fixture.detectChanges();
    const scrim = fixture.nativeElement.querySelector('.pgpt-shell__scrim');
    expect(scrim).not.toBeNull();
    scrim.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-shell__scrim')).toBeNull();
  });
});
