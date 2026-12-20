import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ORBIT_IDS,
  PROJECTS,
  ProjectEntry,
  ProjectStage,
  STAGE_TABS,
  TECH_STRENGTHS
} from '../../data/platform.data';
import { PlatformStateService } from '../../services/platform-state.service';
import { ParticleCanvasComponent } from '../../components/particle-canvas/particle-canvas.component';
import { DarkVortexCanvasComponent } from '../../components/dark-vortex-canvas/dark-vortex-canvas.component';
import { WavyWordmarkComponent } from '../../components/wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, ParticleCanvasComponent, DarkVortexCanvasComponent, WavyWordmarkComponent],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly state = inject(PlatformStateService);

  // Redesigned Kinetic Hero Card
  readonly stageTabs = STAGE_TABS;
  readonly activeStageIdx = signal(0);
  readonly activeStage = computed(() => this.stageTabs[this.activeStageIdx()]);
  readonly stageProjects = computed(() =>
    this.activeStage().projectIds.map((id) => this.state.getProject(id))
  );
  readonly isPlaying = signal(true);
  readonly cardTiltX = signal(0);
  readonly cardTiltY = signal(0);

  // Lifecycle Counts
  readonly totalCount = PROJECTS.length;
  readonly productionCount = PROJECTS.filter((p) => p.stage === 'Production').length;
  readonly inProcessCount = PROJECTS.filter((p) => p.stage === 'In Process').length;
  readonly workingCount = PROJECTS.filter((p) => p.stage === 'Working').length;

  // App Icon Wavy Conveyor Belt & Demo Strengths
  readonly orbitProjects = ORBIT_IDS.map((id) => this.state.getProject(id));
  readonly beltPasses: ('a' | 'b')[] = ['a', 'b'];
  readonly hoveredOrbitKey = signal<string | null>(null);
  readonly blastingKey = signal<string | null>(null);
  readonly techStrengths = TECH_STRENGTHS;

  // Demo Work Filter by Stage (Priority order preserved from PROJECTS)
  readonly demoStages: ('Featured' | ProjectStage)[] = ['Featured', 'Production', 'In Process', 'Working'];
  readonly selectedStage = signal<'Featured' | ProjectStage>('Featured');
  readonly demoProjects = computed(() => {
    const s = this.selectedStage();
    if (s === 'Featured') return PROJECTS.filter((p) => p.featured).slice(0, 6);
    return PROJECTS.filter((p) => p.stage === s).slice(0, 6);
  });

  private revealObserver: IntersectionObserver | null = null;
  private stageTimer: ReturnType<typeof setInterval> | null = null;
  private openModalTimer: ReturnType<typeof setTimeout> | null = null;
  private blastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.startStageCycle();
  }

  ngAfterViewInit(): void {
    const targets = document.querySelectorAll('.reveal');
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('visible'));
      return;
    }
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            this.revealObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    targets.forEach((el) => this.revealObserver?.observe(el));
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
    this.stopStageCycle();
    if (this.openModalTimer) clearTimeout(this.openModalTimer);
    if (this.blastTimer) clearTimeout(this.blastTimer);
  }

  onHeroCardMove(event: MouseEvent): void {
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    this.cardTiltY.set(Number((nx * 5).toFixed(2)));
    this.cardTiltX.set(Number((-ny * 4).toFixed(2)));
  }

  resetHeroCardTilt(): void {
    this.cardTiltX.set(0);
    this.cardTiltY.set(0);
  }

  orbitKey(pass: 'a' | 'b', id: string): string {
    return `${pass}-${id}`;
  }

  togglePlayback(): void {
    const next = !this.isPlaying();
    this.isPlaying.set(next);
    if (next) this.startStageCycle();
    else this.stopStageCycle();
  }

  onOrbitClick(event: MouseEvent, project: ProjectEntry, key: string): void {
    const target = event.currentTarget as HTMLElement | null;
    const rect = target?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : event.clientX;
    const cy = rect ? rect.top + rect.height / 2 : event.clientY;
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;

    this.blastingKey.set(key);
    if (this.blastTimer) clearTimeout(this.blastTimer);
    this.blastTimer = setTimeout(() => this.blastingKey.set(null), 500);

    // Emit the same hero Gaussian dot-field blast wave at the icon's document position
    this.state.emitShockwave(cx, cy + scrollY);

    if (this.openModalTimer) clearTimeout(this.openModalTimer);
    this.openModalTimer = setTimeout(() => this.openProject(project), 260);
  }

  openProject(project: ProjectEntry): void {
    this.state.openProjectModal(project);
  }

  private startStageCycle(): void {
    this.stopStageCycle();
    this.stageTimer = setInterval(() => {
      if (this.isPlaying()) {
        this.activeStageIdx.update((idx) => (idx + 1) % this.stageTabs.length);
      }
    }, 4500);
  }

  private stopStageCycle(): void {
    if (this.stageTimer) {
      clearInterval(this.stageTimer);
      this.stageTimer = null;
    }
  }
}
