import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';

interface NotificationPref {
  readonly key: string;
  readonly label: string;
  readonly description: string;
  email: boolean;
  inApp: boolean;
}

type Channel = 'email' | 'inApp';

@Component({
  selector: 'pgpt-notifications-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent],
  templateUrl: './notifications.page.html',
  styleUrl: './notifications.page.scss',
})
export class NotificationsPage {
  private readonly notify = inject(NotificationService);

  protected readonly prefs = signal<readonly NotificationPref[]>([
    { key: 'review', label: 'Review requests', description: 'When a section is assigned to you for review.', email: true, inApp: true },
    { key: 'approval', label: 'Approvals & signatures', description: 'When a protocol section is approved or signed.', email: true, inApp: true },
    { key: 'ai', label: 'AI generation', description: 'When an AI generation job completes.', email: false, inApp: true },
    { key: 'lock', label: 'Section locks', description: 'When a section you follow is locked or unlocked.', email: false, inApp: true },
    { key: 'mentions', label: 'Comments & mentions', description: 'When someone mentions you in a critique.', email: true, inApp: true },
  ]);

  protected toggle(key: string, channel: Channel): void {
    this.prefs.update((list) =>
      list.map((p) => (p.key === key ? { ...p, [channel]: !p[channel] } : p)),
    );
  }

  protected save(): void {
    this.notify.success('Preferences saved', 'Your notification settings were updated.');
  }
}
