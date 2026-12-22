import { AfterViewInit, Component, HostListener, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LegalDocumentConfig } from '../../data/legal.data';
import { WavyWordmarkComponent } from '../wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-legal-document-shell',
  standalone: true,
  imports: [RouterLink, WavyWordmarkComponent],
  template: `
    <main class="container page-shell">
      <!-- Animated Dark Enterprise Legal Hero -->
      <section class="legal-hero-card">
        <div class="legal-aurora-orb" aria-hidden="true"></div>
        <div class="legal-aurora-orb legal-aurora-orb--secondary" aria-hidden="true"></div>
        <div class="kinetic-grid-bg" aria-hidden="true"></div>

        <div class="legal-hero-top">
          <div class="kinetic-live-pill">
            <span class="beacon-dot"></span>
            <span>{{ doc.badgeText }}</span>
          </div>

          <a [routerLink]="doc.otherRoute" class="kinetic-tab" style="padding: 0.44rem 1.05rem; font-size: 0.8rem; text-decoration: none;">
            {{ doc.otherLabel }}
          </a>
        </div>

        <div class="legal-hero-body">
          <span class="kicker" style="color: var(--stage-accent);">{{ doc.kicker }}</span>
          <h1 class="legal-hero-title">
            <app-wavy-wordmark size="inline" /> {{ doc.title }}
          </h1>
          <p class="legal-hero-sub">{{ doc.subtitle }}</p>
        </div>

        <div class="legal-meta-grid">
          @for (item of doc.metrics; track item.label) {
            <div class="legal-meta-cell">
              <span class="legal-meta-val">{{ item.value }}</span>
              <span class="legal-meta-lbl">{{ item.label }}</span>
            </div>
          }
        </div>
      </section>

      <!-- Two-Column Sticky TOC + Animated Expandable Legal Clauses -->
      <section class="legal-layout">
        <!-- Sticky Navigation Sidebar with Live Reading Progress -->
        <aside class="legal-toc" aria-label="Document contents">
          <div class="legal-toc-head">
            <span class="kicker" style="margin:0;">ON THIS PAGE</span>
            <button type="button" class="legal-toggle-all" (click)="toggleAll()">
              {{ allExpanded() ? 'Collapse all' : 'Expand all' }}
            </button>
          </div>

          <div class="legal-progress-bar" aria-hidden="true">
            <div class="legal-progress-fill" [style.width.%]="readProgress()"></div>
          </div>

          <nav class="legal-toc-list">
            @for (sec of doc.sections; track sec.id) {
              <button
                type="button"
                class="legal-toc-btn"
                [class.active]="activeSectionId() === sec.id"
                (click)="jumpToSection(sec.id)"
              >
                <span class="legal-toc-num">{{ sec.num }}</span>
                <span>{{ sec.title }}</span>
              </button>
            }
          </nav>
        </aside>

        <!-- Detailed Clause Cards -->
        <div class="legal-sections">
          @for (sec of doc.sections; track sec.id; let idx = $index) {
            <article
              [id]="sec.id"
              class="legal-section-card"
              [class.is-highlighted]="highlightedId() === sec.id"
              [style.--delay]="idx"
            >
              <button
                type="button"
                class="legal-sec-trigger"
                (click)="toggleSection(sec.id)"
                [attr.aria-expanded]="isExpanded(sec.id)"
              >
                <span class="legal-sec-head-left">
                  <span class="legal-sec-num">{{ sec.num }}</span>
                  <h2 class="legal-sec-title">{{ sec.title }}</h2>
                </span>

                <svg
                  class="legal-chevron"
                  [class.open]="isExpanded(sec.id)"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div class="legal-accordion-body" [class.open]="isExpanded(sec.id)">
                <div class="legal-accordion-inner">
                  <div class="legal-sec-content">
                    <div class="legal-plain-callout">
                      <span class="legal-plain-tag">Summary Overview</span>
                      {{ sec.summary }}
                    </div>

                    @for (p of sec.paragraphs; track $index) {
                      <p class="legal-prose">{{ p }}</p>
                    }

                    @if (sec.bullets?.length) {
                      <ul class="legal-bullets">
                        @for (b of sec.bullets; track $index) {
                          <li>{{ b }}</li>
                        }
                      </ul>
                    }

                    @if (sec.table; as tbl) {
                      <div class="legal-table-wrap">
                        <table class="legal-table">
                          <thead>
                            <tr>
                              @for (h of tbl.headers; track h) {
                                <th>{{ h }}</th>
                              }
                            </tr>
                          </thead>
                          <tbody>
                            @for (row of tbl.rows; track $index) {
                              <tr>
                                @for (cell of row; track $index) {
                                  <td>{{ cell }}</td>
                                }
                              </tr>
                            }
                          </tbody>
                        </table>
                      </div>
                    }
                  </div>
                </div>
              </div>
            </article>
          }

          <!-- Bottom Governance CTA -->
          <div class="legal-bottom-banner">
            <div>
              <span class="kicker" style="margin-bottom:0.25rem;">COMPLIANCE &amp; INQUIRIES</span>
              <h3 class="stack-cat" style="margin:0 0 0.25rem;">Need a signed NDA or custom SOW?</h3>
              <p class="stack-summary" style="margin:0;">
                Contact our legal and engineering desk directly before kicking off your client build.
              </p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.65rem;">
              <a routerLink="/contact" class="btn-primary">Contact Legal Desk &rarr;</a>
              <a [routerLink]="doc.otherRoute" class="btn-dark">{{ doc.otherLabel }}</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class LegalDocumentShellComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input({ required: true }) doc!: LegalDocumentConfig;

  readonly expandedIds = signal<Set<string>>(new Set());
  readonly activeSectionId = signal<string>('');
  readonly highlightedId = signal<string | null>(null);
  readonly readProgress = signal<number>(12);

  private highlightTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    const all = new Set(this.doc.sections.map((s) => s.id));
    this.expandedIds.set(all);
    if (this.doc.sections.length > 0) {
      this.activeSectionId.set(this.doc.sections[0].id);
    }
  }

  ngAfterViewInit(): void {
    this.updateScrollState();
  }

  ngOnDestroy(): void {
    if (this.highlightTimer) clearTimeout(this.highlightTimer);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.updateScrollState();
  }

  isExpanded(id: string): boolean {
    return this.expandedIds().has(id);
  }

  allExpanded(): boolean {
    return this.expandedIds().size === this.doc.sections.length;
  }

  toggleSection(id: string): void {
    this.expandedIds.update((curr) => {
      const next = new Set(curr);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  toggleAll(): void {
    if (this.allExpanded()) {
      this.expandedIds.set(new Set());
    } else {
      this.expandedIds.set(new Set(this.doc.sections.map((s) => s.id)));
    }
  }

  jumpToSection(id: string): void {
    this.expandedIds.update((curr) => {
      const next = new Set(curr);
      next.add(id);
      return next;
    });
    this.activeSectionId.set(id);
    this.highlightedId.set(id);
    if (this.highlightTimer) clearTimeout(this.highlightTimer);
    this.highlightTimer = setTimeout(() => this.highlightedId.set(null), 1150);

    if (typeof document !== 'undefined') {
      const el = document.getElementById(id);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  private updateScrollState(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0) {
      const pct = Math.min(100, Math.max(8, Math.round((window.scrollY / docHeight) * 100)));
      this.readProgress.set(pct);
    }

    for (let i = this.doc.sections.length - 1; i >= 0; i--) {
      const sec = this.doc.sections[i];
      const el = document.getElementById(sec.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180) {
          this.activeSectionId.set(sec.id);
          break;
        }
      }
    }
  }
}
