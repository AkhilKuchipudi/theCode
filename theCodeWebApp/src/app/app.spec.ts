import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { ProductsPageComponent } from './pages/products-page/products-page.component';
import { ServicesPageComponent } from './pages/services-page/services-page.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { ContactPageComponent } from './pages/contact-page/contact-page.component';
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
        ContactPageComponent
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
    expect(compiled.querySelector('footer')?.textContent).not.toContain('CVPilot');
    expect(compiled.querySelectorAll('.water-wordmark-svg').length).toBeGreaterThanOrEqual(4);
  });

  it('should render redesigned kinetic hero card and demo sections on landing page', async () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('open client projects');
    expect(compiled.querySelector('.hero-kinetic-card')).toBeTruthy();
    expect(compiled.textContent).toContain('Production');
    expect(compiled.textContent).toContain('Undergoing');
    expect(compiled.textContent).toContain('Built');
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

  it('should filter products cleanly by Production, Undergoing, and Built stages', () => {
    const fixture = TestBed.createComponent(ProductsPageComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.selectedStage.set('Production');
    expect(comp.filteredProjects().every((p) => p.stage === 'Production')).toBe(true);

    comp.selectedStage.set('Undergoing');
    expect(comp.filteredProjects().every((p) => p.stage === 'Undergoing')).toBe(true);

    comp.selectedStage.set('Built');
    expect(comp.filteredProjects().every((p) => p.stage === 'Built')).toBe(true);
  });

  it('should toggle dark and light theme via PlatformStateService', () => {
    const service = TestBed.inject(PlatformStateService);
    service.applyTheme('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should safely initialize and stop FaviconAnimatorService', () => {
    const animator = TestBed.inject(FaviconAnimatorService);
    expect(() => {
      animator.start();
      animator.stop();
    }).not.toThrow();
  });

  it('should initialize Firebase app for thecode-567e1', () => {
    const firebaseApp = getFirebaseApp();
    expect(firebaseApp.options.projectId).toBe('thecode-567e1');
  });
});
