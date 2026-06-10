import { NavSection } from '@shared/types/nav.model';

/**
 * Primary navigation (ARCH.md §7 routes + PROJECT_SPEC sidebar).
 * Icons are single-path SVG `d` attributes (24×24, currentColor stroke).
 * Items with `roles` are filtered by the sidebar to the current user.
 */
export const NAV_SECTIONS: readonly NavSection[] = [
  {
    label: 'Dashboard',
    route: '/dashboard',
    icon: 'M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z',
  },
  {
    label: 'Projects',
    route: '/projects',
    icon: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  },
  {
    label: 'Templates',
    route: '/templates',
    icon: 'M4 5h16M4 12h16M4 19h10',
  },
  {
    label: 'Protocol Studio',
    items: [
      {
        label: 'Protocol Sections',
        route: '/protocol-studio',
        icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M9 13h6M9 17h6',
      },
    ],
  },
  {
    label: 'Clinical',
    items: [
      {
        label: 'Schedule of Activities',
        route: '/soa',
        icon: 'M4 5h16M4 5v14h16V5M9 5v14M4 12h16',
      },
      {
        label: 'Search',
        route: '/search',
        icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-4.3-4.3',
      },
    ],
  },
  {
    label: 'Governance',
    items: [
      {
        label: 'Audit Trail',
        route: '/audit',
        icon: 'M9 11l3 3 8-8M21 12a9 9 0 1 1-6.2-8.5',
        roles: ['regulatory_affairs', 'tenant_admin', 'platform_admin'],
      },
      {
        label: 'Corpus',
        route: '/corpus',
        icon: 'M4 7v10l8 4 8-4V7l-8-4-8 4Zm8 4 8-4M12 11v10M12 11 4 7',
        roles: ['platform_admin'],
      },
      {
        label: 'Administration',
        route: '/admin',
        icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8-3a8 8 0 0 1-.1 1.3l2 1.6-2 3.4-2.4-1a8 8 0 0 1-2.2 1.3l-.3 2.6h-4l-.3-2.6a8 8 0 0 1-2.2-1.3l-2.4 1-2-3.4 2-1.6A8 8 0 0 1 4 12l-.1-1.3-2-1.5 2-3.4 2.4 1A8 8 0 0 1 8.5 5.4L8.8 3h4l.3 2.6a8 8 0 0 1 2.2 1.3l2.4-1 2 3.4-2 1.6c.1.4.1.9.1 1.3Z',
        roles: ['tenant_admin', 'platform_admin'],
      },
      {
        label: 'Notifications',
        route: '/notifications',
        icon: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
      },
    ],
  },
];
