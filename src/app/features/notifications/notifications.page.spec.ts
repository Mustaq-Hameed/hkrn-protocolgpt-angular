import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotificationsPage } from './notifications.page';

describe('NotificationsPage', () => {
  let fixture: ComponentFixture<NotificationsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationsPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationsPage);
    fixture.detectChanges();
  });

  it('renders a switch row per preference', () => {
    expect(fixture.nativeElement.querySelectorAll('.pgpt-notif__row').length).toBe(5);
  });

  it('toggles a channel', () => {
    const before = fixture.componentInstance['prefs']()[2].email; // ai email = false
    fixture.componentInstance['toggle']('ai', 'email');
    expect(fixture.componentInstance['prefs']()[2].email).toBe(!before);
  });
});
