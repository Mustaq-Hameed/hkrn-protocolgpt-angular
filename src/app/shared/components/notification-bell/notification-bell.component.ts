import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';

/** Topbar notification bell with unread badge and a dropdown list. */
@Component({
  selector: 'pgpt-notification-bell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-bell.component.html',
  styleUrl: './notification-bell.component.scss',
})
export class NotificationBellComponent {
  private readonly notifications = inject(NotificationService);

  protected readonly open = signal(false);
  protected readonly items = this.notifications.items;
  protected readonly count = computed(() => this.items().length);

  protected toggle(): void {
    this.open.update((o) => !o);
  }

  protected close(): void {
    this.open.set(false);
  }

  protected dismiss(id: string): void {
    this.notifications.dismiss(id);
  }

  protected clearAll(): void {
    this.notifications.clear();
    this.close();
  }
}
