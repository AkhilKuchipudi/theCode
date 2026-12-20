import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WavyWordmarkComponent } from '../wavy-wordmark/wavy-wordmark.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, WavyWordmarkComponent],
  template: `
    <footer id="footer" class="site-footer">
      <div class="container">
        <div class="footer-top">
          <div>
            <p class="footer-tagline">Software engineering, product studio &amp; open client delivery.</p>
            <p class="footer-meta">
              Parent engineering company delivering web platforms, mobile applications, and cloud infrastructure on AWS, MongoDB, Supabase, Firebase, Angular, React, and Spring Boot.
            </p>
          </div>

          <div class="footer-cols">
            <div>
              <h4 class="footer-col-title">Company</h4>
              <ul class="footer-list">
                <li><a routerLink="/about">About Us</a></li>
                <li><a routerLink="/services">Services</a></li>
                <li><a routerLink="/products">Our Products</a></li>
                <li><a routerLink="/contact">Contact Us</a></li>
              </ul>
            </div>

            <div>
              <h4 class="footer-col-title">Capabilities</h4>
              <ul class="footer-list">
                <li><a routerLink="/services">Web &amp; Mobile Apps</a></li>
                <li><a routerLink="/services">Spring Boot &amp; APIs</a></li>
                <li><a routerLink="/services">AWS &amp; Databases</a></li>
                <li><a routerLink="/contact">Open Client Projects</a></li>
              </ul>
            </div>

            <div>
              <h4 class="footer-col-title">Connect</h4>
              <ul class="footer-list">
                <li><a routerLink="/contact">Start a Brief</a></li>
                <li><a href="mailto:hello&#64;thecode.in.net">hello&#64;thecode.in.net</a></li>
                <li><a href="https://play.google.com/store/apps/dev?id=7833961910939109709" target="_blank" rel="noopener noreferrer">Play Store Studio</a></li>
                <li><a routerLink="/products">Production Lifecycle</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="wordmark-wrap" aria-hidden="true">
          <div class="giant-wordmark">
            <app-wavy-wordmark size="giant" />
          </div>
        </div>

        <div class="footer-bottom">
          <div class="footer-legal-left">
            <span class="footer-brand-lockup">
              <app-wavy-wordmark size="sm" />
            </span>
            <a routerLink="/about">Studio</a>
            <a routerLink="/services">Engineering</a>
            <a routerLink="/status">Status</a>
            <a routerLink="/privacy">Privacy Policy</a>
            <a routerLink="/terms">Terms of Service</a>
          </div>
          <div class="footer-legal-right">
            <span>&copy; 2026 <app-wavy-wordmark size="inline" />. Reliable Software Engineering.</span>
            <button
              type="button"
              class="footer-top-btn"
              (click)="scrollToTop()"
              aria-label="Scroll back to top"
              title="Back to top"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m-6 6l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  scrollToTop(): void {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
