import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY_PRINCIPLES, PROJECTS, TECH_STRENGTHS } from '../../data/platform.data';
import { WavyWordmarkComponent } from '../../components/wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, WavyWordmarkComponent],
  template: `
    <main class="container page-shell">
      <section class="page-hero">
        <span class="kicker">ABOUT US</span>
        <h1 class="page-title">The parent company behind 17+ real applications.</h1>
        <p class="page-subtitle">
          <app-wavy-wordmark size="inline" /> is an independent software studio and parent product company. We design, ship, and maintain our own consumer and business software while taking open client engineering projects on the exact same modern stack.
        </p>
      </section>

      <section class="metric-strip">
        <div class="metric-box">
          <span class="metric-num">{{ totalCount }}+</span>
          <span class="metric-label">Apps &amp; Websites</span>
        </div>
        <div class="metric-box">
          <span class="metric-num">{{ productionCount }}</span>
          <span class="metric-label">Live in Production</span>
        </div>
        <div class="metric-box">
          <span class="metric-num">Full-Stack</span>
          <span class="metric-label">Web, Mobile &amp; Cloud</span>
        </div>
        <div class="metric-box">
          <span class="metric-num">Open</span>
          <span class="metric-label">For Client Builds</span>
        </div>
      </section>

      <!-- How We Operate -->
      <section style="margin-bottom: 4rem;">
        <div class="section-head">
          <div>
            <span class="kicker">OUR PHILOSOPHY</span>
            <h2 class="section-title">How <app-wavy-wordmark size="inline" /> works</h2>
          </div>
        </div>

        <div class="directory-grid">
          @for (item of principles; track item.title) {
            <article class="surface-card">
              <h3 class="stack-cat">{{ item.title }}</h3>
              <p class="stack-summary" style="margin-bottom:0;">{{ item.detail }}</p>
            </article>
          }
        </div>
      </section>

      <!-- Technology DNA -->
      <section style="margin-bottom: 4rem;">
        <div class="section-head">
          <div>
            <span class="kicker">TECHNICAL DNA</span>
            <h2 class="section-title">Core stack across our studio</h2>
          </div>
          <a routerLink="/services" class="btn-secondary">Explore Services &rarr;</a>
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

      <section class="split-grid">
        <div class="split-zone">
          <span class="kicker">PORTFOLIO</span>
          <h2 class="split-heading">Explore Production, In Process &amp; Working apps.</h2>
          <p class="split-copy">
            See every web platform, mobile app, and SaaS utility operating under <app-wavy-wordmark size="inline" />.
          </p>
          <a routerLink="/products" class="btn-dark">View All Products &rarr;</a>
        </div>

        <div class="split-zone">
          <span class="kicker">WORK WITH US</span>
          <h2 class="split-heading">Let&apos;s build your next release together.</h2>
          <p class="split-copy">
            Need Angular, React, Spring Boot, MongoDB, Supabase, Firebase, or AWS expertise? Reach out to our studio directly.
          </p>
          <a routerLink="/contact" class="btn-primary">Contact Us &rarr;</a>
        </div>
      </section>
    </main>
  `
})
export class AboutPageComponent {
  readonly principles = COMPANY_PRINCIPLES;
  readonly strengths = TECH_STRENGTHS;
  readonly totalCount = PROJECTS.length;
  readonly productionCount = PROJECTS.filter((p) => p.stage === 'Production').length;
}
