import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LayoutService } from '@core/services/layout.service';
import { SidebarComponent } from '@shared/layouts/sidebar/sidebar.component';
import { TopbarComponent } from '@shared/layouts/topbar/topbar.component';
import { ToastHostComponent } from '@shared/components/toast-host/toast-host.component';

/**
 * Authenticated application shell: dark sidebar rail + glass topbar + routed
 * content. On desktop the sidebar collapses in place; on small screens it
 * becomes an off-canvas drawer with a dismissible scrim.
 */
@Component({
  selector: 'pgpt-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, ToastHostComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  private readonly layout = inject(LayoutService);

  protected readonly collapsed = this.layout.sidebarCollapsed;
  protected readonly mobileOpen = signal(false);

  protected onToggle(): void {
    this.layout.toggleSidebar();
  }

  protected openMobile(): void {
    this.mobileOpen.set(true);
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }
}
