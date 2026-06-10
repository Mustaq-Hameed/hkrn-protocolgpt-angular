import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const SIDEBAR_KEY = 'pgpt.sidebar.collapsed';

function readPersistedCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'true';
  } catch {
    return false; /* storage unavailable */
  }
}

/**
 * Global UI chrome state: sidebar collapse + theme. Pure signals (ARCH.md §6.1).
 *
 * The sidebar collapse preference is persisted to localStorage so it survives
 * reloads — this is a UI preference, not an auth token, so it is exempt from
 * Rule 6.1.5 (which forbids persisting tokens). Theme is reflected to
 * `<html data-theme>` and kept in memory only.
 */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly document = inject(DOCUMENT);

  private readonly _sidebarCollapsed = signal(readPersistedCollapsed());
  private readonly _theme = signal<ThemeMode>('light');

  readonly sidebarCollapsed = this._sidebarCollapsed.asReadonly();
  readonly theme = this._theme.asReadonly();
  readonly isDark = computed(() => this._theme() === 'dark');

  constructor() {
    effect(() => {
      this.document.documentElement.setAttribute('data-theme', this._theme());
    });
    effect(() => {
      const collapsed = this._sidebarCollapsed();
      try {
        localStorage.setItem(SIDEBAR_KEY, String(collapsed));
      } catch {
        /* storage unavailable — preference is not persisted */
      }
    });
  }

  toggleSidebar(): void {
    this._sidebarCollapsed.update((c) => !c);
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this._sidebarCollapsed.set(collapsed);
  }

  toggleTheme(): void {
    this._theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }

  setTheme(mode: ThemeMode): void {
    this._theme.set(mode);
  }
}
