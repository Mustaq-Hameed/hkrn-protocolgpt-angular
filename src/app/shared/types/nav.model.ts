import { UserRole } from '@core/models/user.model';

/** A single sidebar destination. */
export interface NavItem {
  readonly label: string;
  readonly route: string;
  /** Inline SVG path data (single-path icon) rendered by the sidebar. */
  readonly icon: string;
  /** When set, the item is only shown to users holding one of these roles. */
  readonly roles?: readonly UserRole[];
}

/** A labelled group of nav items (e.g. "Authoring"). */
export interface NavGroup {
  readonly label: string;
  readonly items: readonly NavItem[];
}

export type NavSection = NavItem | NavGroup;

export function isNavGroup(section: NavSection): section is NavGroup {
  return (section as NavGroup).items !== undefined;
}
