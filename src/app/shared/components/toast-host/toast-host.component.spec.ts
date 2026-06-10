import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationService } from '@core/services/notification.service';
import { ToastHostComponent } from './toast-host.component';

describe('ToastHostComponent', () => {
  let fixture: ComponentFixture<ToastHostComponent>;
  let notifications: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ToastHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(ToastHostComponent);
    notifications = TestBed.inject(NotificationService);
    fixture.detectChanges();
  });

  it('renders queued toasts and dismisses them', () => {
    notifications.success('Saved', 'All good');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-toast').length).toBe(1);
    expect(fixture.nativeElement.querySelector('.pgpt-toast--success')).not.toBeNull();

    fixture.nativeElement.querySelector('.pgpt-toast__close').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-toast').length).toBe(0);
  });
});
