import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationService } from '@core/services/notification.service';
import { NotificationBellComponent } from './notification-bell.component';

describe('NotificationBellComponent', () => {
  let fixture: ComponentFixture<NotificationBellComponent>;
  let notifications: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationBellComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationBellComponent);
    notifications = TestBed.inject(NotificationService);
    fixture.detectChanges();
  });

  it('shows a badge with the unread count', () => {
    notifications.info('One');
    notifications.warning('Two');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-bell__badge').textContent.trim()).toBe('2');
  });

  it('opens the dropdown and lists notifications', () => {
    notifications.info('Hello');
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-bell__btn').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-bell__item').length).toBe(1);
  });

  it('clears all notifications', () => {
    notifications.info('Hello');
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-bell__btn').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-bell__clear').click();
    fixture.detectChanges();
    expect(fixture.componentInstance['count']()).toBe(0);
  });
});
