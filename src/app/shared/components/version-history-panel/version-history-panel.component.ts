import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';
import { VersionEntry } from '@shared/types/version.model';

/** Vertical timeline of section/protocol versions with restore actions. */
@Component({
  selector: 'pgpt-version-history-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RelativeDatePipe],
  templateUrl: './version-history-panel.component.html',
  styleUrl: './version-history-panel.component.scss',
})
export class VersionHistoryPanelComponent {
  readonly versions = input.required<readonly VersionEntry[]>();
  readonly restore = output<VersionEntry>();
}
