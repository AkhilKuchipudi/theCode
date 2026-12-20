import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ProjectModalComponent } from './components/project-modal/project-modal.component';
import { OfflinePageComponent } from './pages/offline-page/offline-page.component';
import { FaviconAnimatorService } from './services/favicon-animator.service';
import { PlatformStateService } from './services/platform-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ProjectModalComponent, OfflinePageComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  private readonly faviconAnimator = inject(FaviconAnimatorService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly state = inject(PlatformStateService);
  protected readonly title = signal('theCodeWebApp');
  readonly hideChrome = signal(false);

  private navSub: Subscription | null = null;

  ngOnInit(): void {
    this.faviconAnimator.start();
    this.syncRouteChrome();
    this.navSub = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.syncRouteChrome());
  }

  ngOnDestroy(): void {
    this.faviconAnimator.stop();
    this.navSub?.unsubscribe();
  }

  private syncRouteChrome(): void {
    let active = this.route;
    while (active.firstChild) {
      active = active.firstChild;
    }
    this.hideChrome.set(Boolean(active.snapshot.data['hideChrome']));
  }
}
