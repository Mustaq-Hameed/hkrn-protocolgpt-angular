import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { NavItem, isNavGroup } from '@shared/types/nav.model';
import { NAV_SECTIONS } from './nav.config';

interface SidebarGroup {
  readonly label: string | null;
  readonly items: readonly NavItem[];
}

/**
 * Primary navigation rail. Dark in both themes (PROJECT_SPEC darkSidebar),
 * collapsible and sticky. Collapse state is owned by the Shell and passed in.
 * Role-restricted items are filtered to the current user (ARCH.md §7).
 */
@Component({
  selector: 'pgpt-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private readonly auth = inject(AuthService);

  readonly collapsed = input<boolean>(false);
  readonly toggleCollapse = output<void>();

  private visible(item: NavItem): boolean {
    return !item.roles || this.auth.hasAnyRole(item.roles);
  }

  /** Flatten + role-filter standalone items and labelled groups. */
  protected readonly groups = computed<readonly SidebarGroup[]>(() =>
    NAV_SECTIONS.map((section) =>
      isNavGroup(section)
        ? { label: section.label, items: section.items.filter((i) => this.visible(i)) }
        : { label: null, items: [section].filter((i) => this.visible(i)) },
    ).filter((group) => group.items.length > 0),
  );
}
