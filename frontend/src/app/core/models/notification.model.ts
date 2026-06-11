export type NotificationKind = 'info' | 'success' | 'warning' | 'error';

export interface AppNotification {
  readonly id: string;
  readonly kind: NotificationKind;
  readonly title: string;
  readonly message?: string;
  /** Auto-dismiss delay in ms; 0 = sticky until dismissed. */
  readonly timeout: number;
  readonly createdAt: number;
}
