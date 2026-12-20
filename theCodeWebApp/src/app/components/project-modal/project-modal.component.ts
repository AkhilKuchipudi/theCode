import { Component, HostListener, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformStateService } from '../../services/platform-state.service';

@Component({
  selector: 'app-project-modal',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (state.toastMessage()) {
      <div class="toast-wrap" role="status" aria-live="polite">
        <div class="toast-pill">
          <span class="toast-dot"></span>
          <span>{{ state.toastMessage() }}</span>
        </div>
      </div>
    }

    @if (state.selectedProject(); as project) {
      <div class="modal-backdrop" (click)="state.closeProjectModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button type="button" class="modal-close" (click)="state.closeProjectModal()" aria-label="Close">&times;</button>

          <div class="product-modal-head">
            <span class="app-icon-chip app-icon-lg">
              <img [src]="project.icon" [alt]="project.name" class="modal-icon-lg" />
            </span>
            <div>
              <div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap; margin-bottom:0.25rem;">
                <span class="kicker" style="margin:0;">{{ project.kind }}</span>
                <span
                  class="stage-pill"
                  [class.stage-pill--production]="project.stage === 'Production'"
                  [class.stage-pill--in-process]="project.stage === 'In Process'"
                  [class.stage-pill--working]="project.stage === 'Working'"
                >
                  {{ project.stage }}
                </span>
                @if (project.isLive) {
                  <span class="live-pill"><span class="live-pill-dot"></span>Live</span>
                }
              </div>
              <h3 class="modal-title" style="margin:0;">{{ project.name }}</h3>
            </div>
          </div>

          <p class="modal-sub">{{ project.description }}</p>

          <div class="stack-pills" style="margin-bottom: 1rem;">
            @for (tech of project.stack; track tech) {
              <span class="stack-pill">{{ tech }}</span>
            }
          </div>

          <div class="cmd-box">
            <code>{{ project.url }}</code>
            <button type="button" class="copy-sm" (click)="copyText(project.url)">Copy</button>
          </div>

          <div class="modal-btn-row">
            @if (project.hasLiveUrl) {
              <a [href]="project.url" target="_blank" rel="noopener noreferrer" class="btn-primary">
                Visit live site &nearr;
              </a>
            } @else {
              <a routerLink="/contact" class="btn-primary" (click)="state.closeProjectModal()">
                Request Similar Build
              </a>
            }
            <a routerLink="/products" class="btn-secondary" (click)="state.closeProjectModal()">
              All Products &rarr;
            </a>
          </div>
        </div>
      </div>
    }
  `
})
export class ProjectModalComponent {
  readonly state = inject(PlatformStateService);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.state.selectedProject()) {
      this.state.closeProjectModal();
    }
  }

  copyText(value: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    this.state.showToast(`Copied: ${value}`);
  }
}
