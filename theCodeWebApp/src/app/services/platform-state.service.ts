import { Injectable, OnDestroy, signal } from '@angular/core';
import { PROJECTS, ProjectEntry, ProjectStage } from '../data/platform.data';

export type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class PlatformStateService implements OnDestroy {
  readonly theme = signal<ThemeMode>('light');
  readonly toastMessage = signal<string | null>(null);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly selectedProject = signal<ProjectEntry | null>(null);
  readonly shockwaveTrigger = signal<{ x: number; y: number; id: number } | null>(null);
  readonly isOnline = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  readonly offlineDismissed = signal<boolean>(false);

  private readonly onOnline = () => {
    this.isOnline.set(true);
    this.offlineDismissed.set(false);
    this.showToast('Connection restored');
  };

  private readonly onOffline = () => {
    this.isOnline.set(false);
    this.offlineDismissed.set(false);
  };

  constructor() {
    this.initTheme();
    this.initNetworkListeners();
  }

  private initTheme(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const saved = window.localStorage?.getItem('thecode-theme');
    const mode: ThemeMode = saved === 'dark' ? 'dark' : 'light';
    this.applyTheme(mode);
  }

  private initNetworkListeners(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('online', this.onOnline, { passive: true });
    window.addEventListener('offline', this.onOffline, { passive: true });
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.onOnline);
      window.removeEventListener('offline', this.onOffline);
    }
  }

  setOnlineStatus(online: boolean): void {
    this.isOnline.set(online);
    if (online) {
      this.offlineDismissed.set(false);
    }
  }

  dismissOfflineOverlay(): void {
    this.offlineDismissed.set(true);
  }

  toggleTheme(): void {
    const next: ThemeMode = this.theme() === 'light' ? 'dark' : 'light';
    this.applyTheme(next);
    this.showToast(next === 'dark' ? 'Dark theme enabled' : 'Light theme enabled');
  }

  applyTheme(mode: ThemeMode): void {
    this.theme.set(mode);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', mode);
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('thecode-theme', mode);
    }
  }

  getProject(id: string): ProjectEntry {
    return PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
  }

  getByStage(stage: ProjectStage): ProjectEntry[] {
    return PROJECTS.filter((p) => p.stage === stage);
  }

  openProjectModal(project: ProjectEntry): void {
    this.selectedProject.set(project);
  }

  closeProjectModal(): void {
    this.selectedProject.set(null);
  }

  showToast(message: string): void {
    this.toastMessage.set(message);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMessage.set(null), 3200);
  }

  emitShockwave(x: number, y: number): void {
    this.shockwaveTrigger.set({ x, y, id: Date.now() });
  }
}
