import { TestBed } from '@angular/core/testing';
import { LayoutService } from './layout.service';

describe('LayoutService', () => {
  let service: LayoutService;

  beforeEach(() => {
    localStorage.removeItem('pgpt.sidebar.collapsed');
    TestBed.configureTestingModule({});
    service = TestBed.inject(LayoutService);
  });

  afterEach(() => {
    localStorage.removeItem('pgpt.sidebar.collapsed');
  });

  it('defaults to expanded sidebar and light theme', () => {
    expect(service.sidebarCollapsed()).toBe(false);
    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBe(false);
  });

  it('toggles the sidebar', () => {
    service.toggleSidebar();
    expect(service.sidebarCollapsed()).toBe(true);
    service.toggleSidebar();
    expect(service.sidebarCollapsed()).toBe(false);
  });

  it('persists the sidebar collapse preference', () => {
    TestBed.tick();
    service.setSidebarCollapsed(true);
    TestBed.tick();
    expect(localStorage.getItem('pgpt.sidebar.collapsed')).toBe('true');
  });

  it('toggles theme and reflects it onto <html data-theme>', () => {
    TestBed.tick(); // flush the reflect effect
    service.toggleTheme();
    TestBed.tick();
    expect(service.isDark()).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
