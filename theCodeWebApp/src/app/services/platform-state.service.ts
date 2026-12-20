import { Injectable, signal } from '@angular/core';
import { PROJECTS, ProjectEntry, ProjectStage } from '../data/platform.data';

export type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class PlatformStateService {
  readonly theme = signal<ThemeMode>('light');
  readonly toastMessage = signal<string | null>(null);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly selectedProject = signal<ProjectEntry | null>(null);
  readonly shockwaveTrigger = signal<{ x: number; y: number; id: number } | null>(null);

  constructor() {
    this.initTheme();
  }

  private initTheme(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const saved = window.localStorage?.getItem('thecode-theme');
    const mode: ThemeMode = saved === 'dark' ? 'dark' : 'light';
    this.applyTheme(mode);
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
