import { Component, inject, signal } from '@angular/core';
import {
  CONTACT_SCOPES,
  CONTACT_TECH_OPTIONS,
  CONTACT_TIMELINES
} from '../../data/platform.data';
import { PlatformStateService } from '../../services/platform-state.service';
import { WavyWordmarkComponent } from '../../components/wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [WavyWordmarkComponent],
  template: `
    <main class="container page-shell">
      <section class="page-hero">
        <span class="kicker">CONTACT US &bull; OPEN CLIENT PROJECTS</span>
        <h1 class="page-title">Start your project with <app-wavy-wordmark size="inline" />.</h1>
        <p class="page-subtitle">
          Share your product goals, target platforms, and preferred technologies. Our engineering team reviews every brief directly and replies with a practical architecture &amp; delivery plan.
        </p>
      </section>

      <div class="two-col-grid">
        <!-- Project Brief Form -->
        <section class="surface-card">
          @if (!submitted()) {
            <h2 class="stack-cat" style="font-size: 1.25rem; margin-bottom: 1rem;">Project Scope &amp; Details</h2>

            <form class="ent-form" (submit)="submitBrief($event)">
              <div>
                <span class="kicker" style="margin-bottom:0.45rem;">1. PROJECT TYPE</span>
                <div class="filter-bar">
                  @for (scope of scopes; track scope) {
                    <button
                      type="button"
                      class="seg-btn"
                      [class.active]="selectedScope() === scope"
                      (click)="selectedScope.set(scope)"
                    >
                      {{ scope }}
                    </button>
                  }
                </div>
              </div>

              <div>
                <span class="kicker" style="margin-bottom:0.45rem;">2. PREFERRED TECH STACK (SELECT ANY)</span>
                <div class="filter-bar">
                  @for (tech of techOptions; track tech) {
                    <button
                      type="button"
                      class="preset-chip"
                      [class.active]="selectedTechs().includes(tech)"
                      (click)="toggleTech(tech)"
                    >
                      {{ tech }}
                    </button>
                  }
                </div>
              </div>

              <div>
                <span class="kicker" style="margin-bottom:0.45rem;">3. TARGET TIMELINE</span>
                <div class="filter-bar">
                  @for (time of timelines; track time) {
                    <button
                      type="button"
                      class="seg-btn"
                      [class.active]="selectedTimeline() === time"
                      (click)="selectedTimeline.set(time)"
                    >
                      {{ time }}
                    </button>
                  }
                </div>
              </div>

              <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem;">
                <input
                  type="text"
                  required
                  placeholder="Your name *"
                  [value]="name()"
                  (input)="name.set($any($event.target).value)"
                  class="modal-input"
                />
                <input
                  type="email"
                  required
                  placeholder="Work email *"
                  [value]="email()"
                  (input)="email.set($any($event.target).value)"
                  class="modal-input"
                />
              </div>

              <input
                type="text"
                placeholder="Company / Organization (optional)"
                [value]="company()"
                (input)="company.set($any($event.target).value)"
                class="modal-input"
              />

              <textarea
                rows="4"
                required
                placeholder="Describe what you want to build, key features, or existing systems to integrate *"
                [value]="summary()"
                (input)="summary.set($any($event.target).value)"
                class="modal-textarea"
              ></textarea>

              <button type="submit" class="btn-primary cta-lg" style="width:100%;">
                Submit Project Inquiry
              </button>
            </form>
          } @else {
            <div class="success-box">
              <div class="success-check">&#10003;</div>
              <h2 class="modal-title">Inquiry received cleanly</h2>
              <p class="modal-sub">
                Thank you{{ name() ? ', ' + name() : '' }}. We logged your <strong>{{ selectedScope() }}</strong> inquiry ({{ selectedTimeline() }}) targeting
                <strong>{{ selectedTechs().length ? selectedTechs().join(', ') : 'Recommended Stack' }}</strong>.
              </p>
              <button type="button" class="btn-dark" (click)="resetForm()">Send Another Inquiry</button>
            </div>
          }
        </section>

        <!-- Direct Corporate Contact Info -->
        <aside style="display:flex; flex-direction:column; gap: 1rem;">
          <div class="surface-card">
            <span class="kicker">DIRECT STUDIO CONTACT</span>
            <h3 class="stack-cat">Reach us directly</h3>
            <p class="stack-summary">
              Prefer direct email or reviewing our live apps first? Connect through our official company channels.
            </p>
            <div style="display:flex; flex-direction:column; gap: 0.75rem; font-size: 0.88rem;">
              <div>
                <div style="color: var(--ink-muted); font-size: 0.76rem;">General &amp; Project Inquiries</div>
                <a href="mailto:hello&#64;thecode.in.net" class="chapter-visit">hello&#64;thecode.in.net</a>
              </div>
              <div>
                <div style="color: var(--ink-muted); font-size: 0.76rem;">Mobile Studio Publisher</div>
                <a href="https://play.google.com/store/apps/dev?id=7833961910939109709" target="_blank" rel="noopener noreferrer" class="chapter-visit">
                  Google Play Developer Profile &nearr;
                </a>
              </div>
            </div>
          </div>

          <div class="surface-card">
            <span class="kicker">ENGAGEMENT STANDARDS</span>
            <h3 class="stack-cat">What to expect</h3>
            <ul style="margin: 0; padding-left: 1.15rem; color: var(--ink-secondary); font-size: 0.85rem; line-height: 1.75;">
              <li>Clear stack recommendation across AWS, MongoDB, Supabase, Firebase, Angular, React, or Spring Boot.</li>
              <li>Weekly milestone demos in staging before production rollout.</li>
              <li>Full source ownership and deployment documentation at handover.</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  `
})
export class ContactPageComponent {
  private readonly state = inject(PlatformStateService);

  readonly scopes = CONTACT_SCOPES;
  readonly techOptions = CONTACT_TECH_OPTIONS;
  readonly timelines = CONTACT_TIMELINES;

  readonly selectedScope = signal(CONTACT_SCOPES[0]);
  readonly selectedTechs = signal<string[]>(['Angular', 'AWS', 'MongoDB']);
  readonly selectedTimeline = signal(CONTACT_TIMELINES[1]);
  readonly name = signal('');
  readonly email = signal('');
  readonly company = signal('');
  readonly summary = signal('');
  readonly submitted = signal(false);

  toggleTech(tech: string): void {
    this.selectedTechs.update((curr) =>
      curr.includes(tech) ? curr.filter((t) => t !== tech) : [...curr, tech]
    );
  }

  submitBrief(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.state.showToast('Project inquiry sent to theCode!');
  }

  resetForm(): void {
    this.submitted.set(false);
    this.summary.set('');
  }
}
