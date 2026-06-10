import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';
import { Project } from '@shared/types/protocol.model';

/** Premium project card used on the dashboard and projects list. */
@Component({
  selector: 'pgpt-project-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusBadgeComponent, RelativeDatePipe],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.scss',
})
export class ProjectCardComponent {
  readonly project = input.required<Project>();
  readonly open = output<Project>();

  protected activate(): void {
    this.open.emit(this.project());
  }
}
