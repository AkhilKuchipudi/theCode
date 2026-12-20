import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PlatformStateService } from '../../services/platform-state.service';
import { WavyWordmarkComponent } from '../wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, WavyWordmarkComponent],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <div class="header-left">
          <a routerLink="/" class="brand-lockup" aria-label="theCode Home">
            <app-wavy-wordmark size="nav" />
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-link">Home</a>
            <a routerLink="/services" routerLinkActive="active" class="nav-link">Services</a>
            <a routerLink="/products" routerLinkActive="active" class="nav-link">Our Products</a>
            <a routerLink="/about" routerLinkActive="active" class="nav-link">About Us</a>
            <a routerLink="/contact" routerLinkActive="active" class="nav-link">Contact</a>
          </nav>
        </div>

        <div class="header-right">
          <button
            type="button"
            class="theme-toggle-btn"
            (click)="state.toggleTheme()"
            [attr.aria-label]="state.theme() === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
            [title]="state.theme() === 'light' ? 'Dark theme' : 'Light theme'"
          >
            @if (state.theme() === 'light') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            } @else {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="5" />
                <path stroke-linecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            }
          </button>

          <a routerLink="/contact" class="btn-primary header-cta">Start a Project</a>

          <button
            type="button"
            class="mobile-toggle"
            (click)="mobileOpen.set(!mobileOpen())"
            aria-label="Toggle menu"
            [attr.aria-expanded]="mobileOpen()"
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                [attr.d]="mobileOpen() ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'"
              />
            </svg>
          </button>
        </div>
      </div>

      @if (mobileOpen()) {
        <div class="mobile-drawer">
          <div class="mobile-links">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="mobileOpen.set(false)">Home</a>
            <a routerLink="/services" routerLinkActive="active" (click)="mobileOpen.set(false)">Services</a>
            <a routerLink="/products" routerLinkActive="active" (click)="mobileOpen.set(false)">Our Products</a>
            <a routerLink="/about" routerLinkActive="active" (click)="mobileOpen.set(false)">About Us</a>
            <a routerLink="/contact" routerLinkActive="active" (click)="mobileOpen.set(false)">Contact Us</a>
          </div>
          <div class="mobile-actions">
            <a routerLink="/contact" class="btn-primary mobile-full-btn" (click)="mobileOpen.set(false)">Start a Project</a>
            <a routerLink="/products" class="btn-secondary mobile-full-btn" (click)="mobileOpen.set(false)">Our Products</a>
          </div>
        </div>
      }
    </header>
  `
})
export class NavbarComponent {
  readonly state = inject(PlatformStateService);
  readonly mobileOpen = signal(false);
}
