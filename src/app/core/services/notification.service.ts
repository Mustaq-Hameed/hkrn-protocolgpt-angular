import { Injectable, signal } from '@angular/core';
import { AppNotification, NotificationKind } from '../models/notification.model';

/**
 * In-app toast/notification queue. UI state is held in signals; consumers
 * render an `aria-live="polite"` region so screen readers announce changes
 * (ARCH.md Rule 6.3).
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _items = signal<readonly AppNotification[]>([]);
  private seq = 0;

  readonly items = this._items.asReadonly();

  private push(
    kind: NotificationKind,
    title: string,
    message?: string,
    timeout = 5000,
  ): string {
    const id = `ntf-${++this.seq}`;
    const notification: AppNotification = {
      id,
      kind,
      title,
      message,
      timeout,
      createdAt: Date.now(),
    };
    this._items.update((list) => [...list, notification]);
    if (timeout > 0) {
      setTimeout(() => this.dismiss(id), timeout);
    }
    return id;
  }

  info(title: string, message?: string): string {
    return this.push('info', title, message);
  }

  success(title: string, message?: string): string {
    return this.push('success', title, message);
  }

  warning(title: string, message?: string): string {
    return this.push('warning', title, message, 8000);
  }

  error(title: string, message?: string): string {
    // Errors are sticky until the user dismisses them.
    return this.push('error', title, message, 0);
  }

  dismiss(id: string): void {
    this._items.update((list) => list.filter((n) => n.id !== id));
  }

  clear(): void {
    this._items.set([]);
  }
}
