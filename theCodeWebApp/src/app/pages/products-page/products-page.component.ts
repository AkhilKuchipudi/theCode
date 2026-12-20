import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PROJECTS, ProjectEntry, ProjectKind, ProjectStage } from '../../data/platform.data';
import { PlatformStateService } from '../../services/platform-state.service';
import { WavyWordmarkComponent } from '../../components/wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [RouterLink, WavyWordmarkComponent],
  template: `
    <main class="container page-shell">
      <section class="page-hero">
        <span class="kicker">OUR PRODUCTS &amp; PORTFOLIO</span>
        <h1 class="page-title">Production, in process &amp; working projects.</h1>
        <p class="page-subtitle">
          Browse the complete ecosystem engineered under <app-wavy-wordmark size="inline" />, ordered by live Production priority first, followed by apps In Process with custom icons and active Working builds.
        </p>
      </section>

      <!-- Lifecycle Summary Metrics -->
      <section class="metric-strip" aria-label="Project lifecycle summary">
        <div class="metric-box">
          <span class="metric-num">{{ totalCount }}</span>
          <span class="metric-label">Total Applications</span>
        </div>
        <div class="metric-box">
          <span class="metric-num">{{ productionCount }}</span>
          <span class="metric-label">Live in Production</span>
        </div>
        <div class="metric-box">
          <span class="metric-num">{{ inProcessCount }}</span>
          <span class="metric-label">In Process</span>
        </div>
        <div class="metric-box">
          <span class="metric-num">{{ workingCount }}</span>
          <span class="metric-label">Working Builds</span>
        </div>
      </section>

      <!-- Stage & Kind Filters -->
      <section class="section-head" style="margin-bottom: 1.75rem;">
        <div>
          <span class="kicker" style="margin-bottom:0.4rem;">LIFECYCLE STAGE</span>
          <div class="filter-bar">
            @for (stage of stageFilters; track stage) {
              <button
                type="button"
                class="preset-chip"
                [class.active]="selectedStage() === stage"
                (click)="selectedStage.set(stage)"
              >
                {{ stage }}
              </button>
            }
          </div>
        </div>

        <div>
          <span class="kicker" style="margin-bottom:0.4rem;">PLATFORM TYPE</span>
          <div class="filter-bar">
            @for (kind of kindFilters; track kind) {
              <button
                type="button"
                class="preset-chip"
                [class.active]="selectedKind() === kind"
                (click)="selectedKind.set(kind)"
              >
                {{ kind }}
              </button>
            }
          </div>
        </div>
      </section>

      <!-- Projects Grid -->
      <section class="directory-grid" style="margin-bottom: 4rem;">
        @for (project of filteredProjects(); track project.id) {
          <article class="work-card" (click)="inspectProject(project)">
            <div class="work-top">
              <div class="work-icon-box">
                <img [src]="project.icon" [alt]="project.name" />
              </div>
              <div class="work-badges">
                @if (project.isLive) {
                  <span class="live-pill"><span class="live-pill-dot"></span>Live</span>
                }
                <span class="dir-kind">{{ project.kind }}</span>
                <span
                  class="stage-pill"
                  [class.stage-pill--production]="project.stage === 'Production'"
                  [class.stage-pill--in-process]="project.stage === 'In Process'"
                  [class.stage-pill--working]="project.stage === 'Working'"
                >
                  {{ project.stage }}
                </span>
              </div>
            </div>

            <h2 class="work-name">{{ project.name }}</h2>
            <p class="work-tagline">{{ project.description }}</p>

            <div class="work-stack">
              @for (tech of project.stack; track tech) {
                <span class="work-tech-tag">{{ tech }}</span>
              }
            </div>

            <div class="dir-foot">
              @if (project.hasLiveUrl) {
                <a
                  [href]="project.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="chapter-visit"
                  (click)="$event.stopPropagation()"
                >
                  Visit live &nearr;
                </a>
              } @else {
                <span class="dir-link">Inspect project &rarr;</span>
              }
              <span class="dir-stack">{{ project.isLive ? 'Live App' : project.stage }}</span>
            </div>
          </article>
        }
      </section>

      <section class="split-zone">
        <span class="kicker">OPEN CLIENT PROJECTS</span>
        <h2 class="split-heading">Want us to build something similar?</h2>
        <p class="split-copy">
          From initial MVP architecture to production deployment, our team is ready for your next software project.
        </p>
        <a routerLink="/contact" class="btn-primary cta-lg">Discuss Your Project &rarr;</a>
      </section>
    </main>
  `
})
export class ProductsPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly state = inject(PlatformStateService);

  readonly stageFilters: ('All' | ProjectStage)[] = ['All', 'Production', 'In Process', 'Working'];
  readonly kindFilters: ('All Platforms' | ProjectKind)[] = ['All Platforms', 'Web App', 'Mobile App', 'Website'];

  readonly selectedStage = signal<'All' | ProjectStage>('All');
  readonly selectedKind = signal<'All Platforms' | ProjectKind>('All Platforms');

  readonly totalCount = PROJECTS.length;
  readonly productionCount = PROJECTS.filter((p) => p.stage === 'Production').length;
  readonly inProcessCount = PROJECTS.filter((p) => p.stage === 'In Process').length;
  readonly workingCount = PROJECTS.filter((p) => p.stage === 'Working').length;

  readonly filteredProjects = computed(() => {
    const stage = this.selectedStage();
    const kind = this.selectedKind();
    return PROJECTS.filter((project) => {
      const stageMatch = stage === 'All' || project.stage === stage;
      const kindMatch = kind === 'All Platforms' || project.kind === kind;
      return stageMatch && kindMatch;
    });
  });

  ngOnInit(): void {
    const stageParam = this.route.snapshot.queryParamMap.get('stage');
    if (stageParam === 'Production' || stageParam === 'In Process' || stageParam === 'Working') {
      this.selectedStage.set(stageParam);
    }
  }

  inspectProject(project: ProjectEntry): void {
    this.state.openProjectModal(project);
  }
}
