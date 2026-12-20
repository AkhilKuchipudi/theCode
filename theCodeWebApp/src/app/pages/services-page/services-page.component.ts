import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DELIVERY_PROCESS, SERVICE_PILLARS, TECH_STRENGTHS } from '../../data/platform.data';
import { WavyWordmarkComponent } from '../../components/wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [RouterLink, WavyWordmarkComponent],
  template: `
    <main class="container page-shell">
      <section class="page-hero">
        <span class="kicker">SERVICES &amp; OPEN CLIENT ENGINEERING</span>
        <h1 class="page-title">End-to-end software built for scale.</h1>
        <p class="page-subtitle">
          Alongside running our in-house products, <app-wavy-wordmark size="inline" /> partners with startups and businesses on open client projects&mdash;owning frontend, mobile, backend APIs, and AWS cloud infrastructure from architecture to launch.
        </p>
      </section>

      <!-- Service Pillars -->
      <section style="margin-bottom: 4rem;">
        <div class="section-head">
          <div>
            <span class="kicker">WHAT WE DELIVER</span>
            <h2 class="section-title">Core service capabilities</h2>
          </div>
          <a routerLink="/contact" class="btn-primary">Request a Proposal &rarr;</a>
        </div>

        <div class="two-col-grid">
          @for (service of pillars; track service.title) {
            <article class="surface-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; margin-bottom:0.65rem;">
                <h3 class="stack-cat" style="margin:0;">{{ service.title }}</h3>
                <span class="stage-pill stage-pill--production">{{ service.tag }}</span>
              </div>
              <p class="stack-summary">{{ service.summary }}</p>

              <ul style="margin: 0 0 1.25rem; padding-left: 1.15rem; color: var(--ink-secondary); font-size: 0.85rem; line-height: 1.7;">
                @for (item of service.deliverables; track item) {
                  <li>{{ item }}</li>
                }
              </ul>

              <div class="stack-pills">
                @for (tech of service.stack; track tech) {
                  <span class="stack-pill">{{ tech }}</span>
                }
              </div>
            </article>
          }
        </div>
      </section>

      <!-- Tech Strengths -->
      <section style="margin-bottom: 4rem;">
        <div class="section-head">
          <div>
            <span class="kicker">ENGINEERING STACK</span>
            <h2 class="section-title">Technologies we specialize in</h2>
          </div>
        </div>

        <div class="four-col-grid">
          @for (group of strengths; track group.category) {
            <div class="stack-card">
              <h3 class="stack-cat">{{ group.category }}</h3>
              <p class="stack-summary">{{ group.summary }}</p>
              <div class="stack-pills">
                @for (item of group.items; track item) {
                  <span class="stack-pill">{{ item }}</span>
                }
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Delivery Process -->
      <section style="margin-bottom: 3.5rem;">
        <div class="section-head">
          <div>
            <span class="kicker">HOW WE WORK</span>
            <h2 class="section-title">Transparent 4-stage delivery workflow</h2>
          </div>
        </div>

        <div class="four-col-grid">
          @for (phase of process; track phase.step) {
            <div class="stack-card">
              <span class="kicker" style="margin-bottom:0.35rem;">STEP {{ phase.step }}</span>
              <h3 class="stack-cat">{{ phase.title }}</h3>
              <p class="stack-summary" style="margin-bottom:0;">{{ phase.detail }}</p>
            </div>
          }
        </div>
      </section>

      <section class="split-zone">
        <span class="kicker">OPEN FOR NEW WORK</span>
        <h2 class="split-heading">Ready to kick off your build?</h2>
        <p class="split-copy">
          Tell us about your timeline and preferred stack&mdash;our engineers will respond with a concrete roadmap.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:0.75rem; justify-content:center;">
          <a routerLink="/contact" class="btn-primary cta-lg">Start a Project</a>
          <a routerLink="/products" class="btn-dark cta-lg">See Our Work</a>
        </div>
      </section>
    </main>
  `
})
export class ServicesPageComponent {
  readonly pillars = SERVICE_PILLARS;
  readonly strengths = TECH_STRENGTHS;
  readonly process = DELIVERY_PROCESS;
}
