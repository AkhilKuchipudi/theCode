import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { ProductsPageComponent } from './pages/products-page/products-page.component';
import { ServicesPageComponent } from './pages/services-page/services-page.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { ContactPageComponent } from './pages/contact-page/contact-page.component';
import { PrivacyPageComponent } from './pages/privacy-page/privacy-page.component';
import { TermsPageComponent } from './pages/terms-page/terms-page.component';
import { NotFoundPageComponent } from './pages/not-found-page/not-found-page.component';
import { OfflinePageComponent } from './pages/offline-page/offline-page.component';
import { MaintenancePageComponent } from './pages/maintenance-page/maintenance-page.component';
import { LighthouseSceneComponent, resolveSkyModeFromHour } from './components/lighthouse-scene/lighthouse-scene.component';
import { PROJECTS } from './data/platform.data';
import { PlatformStateService } from './services/platform-state.service';
import { FaviconAnimatorService } from './services/favicon-animator.service';
import { getFirebaseApp } from './firebase';

describe('theCode Standalone Application', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        LandingPageComponent,
        ProductsPageComponent,
        ServicesPageComponent,
        AboutPageComponent,
        ContactPageComponent,
        PrivacyPageComponent,
        TermsPageComponent,
        NotFoundPageComponent,
        OfflinePageComponent,
        MaintenancePageComponent,
        LighthouseSceneComponent
      ],
      providers: [provideRouter(routes)]
    }).compileComponents();
  });

  it('should create the standalone root shell with navbar and reliable footer', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance).toBeTruthy();
    expect(compiled.querySelector('footer')?.textContent).toContain('About Us');
    expect(compiled.querySelector('footer')?.textContent).toContain('Privacy Policy');
    expect(compiled.querySelector('footer')?.textContent).toContain('Terms of Service');
    expect(compiled.querySelector('footer')?.textContent).not.toContain('CVPilot');
    expect(compiled.querySelectorAll('.water-wordmark-svg').length).toBeGreaterThanOrEqual(4);
    expect(compiled.querySelector('.footer-top-btn')).toBeTruthy();
  });

  it('should render redesigned kinetic hero card and demo sections on landing page', async () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('open client projects');
    expect(compiled.querySelector('.hero-kinetic-card')).toBeTruthy();
    expect(compiled.querySelector('.orbit-center-logo img')).toBeTruthy();
    expect(compiled.textContent).toContain('Production');
    expect(compiled.textContent).toContain('In Process');
    expect(compiled.textContent).toContain('Working');
    expect(compiled.textContent).toContain('AWS');
    expect(compiled.textContent).toContain('Spring Boot');
    expect(compiled.querySelectorAll('.orbit-belt-group').length).toBe(2);

    const firstTile = compiled.querySelector('.orbit-tile') as HTMLButtonElement | null;
    expect(firstTile).toBeTruthy();
    firstTile?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.blastingKey()).toBeTruthy();
    expect(fixture.componentInstance.state.shockwaveTrigger()).toBeTruthy();
  });

  it('should filter products in priority order by Production, In Process, and Working', () => {
    const topSevenIds = PROJECTS.slice(0, 7).map((p) => p.id);
    expect(topSevenIds).toEqual([
      'rummy-gang',
      'chant-counter',
      'raven-chat',
      'salah-mobile',
      'shramik-mobile',
      'fast-fingers',
      'qr-studio'
    ]);
    expect(PROJECTS.slice(0, 7).every((p) => p.stage === 'Production' && p.isLive)).toBe(true);

    const fixture = TestBed.createComponent(ProductsPageComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.selectedStage.set('Production');
    expect(comp.filteredProjects().length).toBe(7);
    expect(comp.filteredProjects().every((p) => p.stage === 'Production')).toBe(true);

    comp.selectedStage.set('In Process');
    expect(comp.filteredProjects().every((p) => p.stage === 'In Process')).toBe(true);

    comp.selectedStage.set('Working');
    expect(comp.filteredProjects().every((p) => p.stage === 'Working')).toBe(true);
  });

  it('should toggle dark and light theme via PlatformStateService', () => {
    const service = TestBed.inject(PlatformStateService);
    service.applyTheme('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should render full-screen 404, Offline, and Status pages without navbar or footer', async () => {
    expect(resolveSkyModeFromHour(22)).toBe('night');
    expect(resolveSkyModeFromHour(4)).toBe('night');
    expect(resolveSkyModeFromHour(10)).toBe('day');
    expect(resolveSkyModeFromHour(18)).toBe('day');

    const rootFixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/404');
    rootFixture.detectChanges();
    await rootFixture.whenStable();
    expect(rootFixture.componentInstance.hideChrome()).toBe(true);
    expect(rootFixture.nativeElement.querySelector('app-navbar')).toBeNull();
    expect(rootFixture.nativeElement.querySelector('app-footer')).toBeNull();
    expect(rootFixture.nativeElement.querySelector('.scene-stage-full')).toBeTruthy();
    expect(rootFixture.nativeElement.querySelector('.lighthouse-canvas')).toBeTruthy();

    await router.navigateByUrl('/offline');
    rootFixture.detectChanges();
    expect(rootFixture.componentInstance.hideChrome()).toBe(true);
    expect(rootFixture.nativeElement.textContent).toContain('NO NETWORK');

    await router.navigateByUrl('/status');
    rootFixture.detectChanges();
    expect(rootFixture.componentInstance.hideChrome()).toBe(true);
    expect(rootFixture.nativeElement.textContent).toContain('SYSTEM STATUS');

    await router.navigateByUrl('/');
    rootFixture.detectChanges();
    expect(rootFixture.componentInstance.hideChrome()).toBe(false);
    expect(rootFixture.nativeElement.querySelector('app-navbar')).toBeTruthy();
    expect(rootFixture.nativeElement.querySelector('app-footer')).toBeTruthy();
  });

  it('should safely initialize and stop FaviconAnimatorService', () => {
    const animator = TestBed.inject(FaviconAnimatorService);
    expect(() => {
      animator.start();
      animator.stop();
    }).not.toThrow();
  });

  it('should render Privacy Policy and Terms of Service enterprise hubs with interactive sections', () => {
    const privacyFixture = TestBed.createComponent(PrivacyPageComponent);
    privacyFixture.detectChanges();
    const privacyEl = privacyFixture.nativeElement as HTMLElement;
    expect(privacyEl.textContent).toContain('Privacy Policy');
    expect(privacyEl.querySelectorAll('.legal-section-card').length).toBe(10);
    expect(privacyEl.querySelectorAll('.legal-table').length).toBe(2);

    const termsFixture = TestBed.createComponent(TermsPageComponent);
    termsFixture.detectChanges();
    const termsEl = termsFixture.nativeElement as HTMLElement;
    expect(termsEl.textContent).toContain('Terms of Service');
    expect(termsEl.querySelectorAll('.legal-section-card').length).toBe(10);
    expect(termsEl.querySelectorAll('.legal-table').length).toBe(1);
    expect(termsEl.textContent).toContain('Statement of Work');

    const contactFixture = TestBed.createComponent(ContactPageComponent);
    contactFixture.detectChanges();
    expect(contactFixture.nativeElement.querySelector('.form-card form')).toBeTruthy();
  });

  it('should initialize Firebase app for thecode-567e1', () => {
    const firebaseApp = getFirebaseApp();
    expect(firebaseApp.options.projectId).toBe('thecode-567e1');
  });
});
