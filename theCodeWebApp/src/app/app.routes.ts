import { Routes } from '@angular/router';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { ServicesPageComponent } from './pages/services-page/services-page.component';
import { ProductsPageComponent } from './pages/products-page/products-page.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { ContactPageComponent } from './pages/contact-page/contact-page.component';
import { PrivacyPageComponent } from './pages/privacy-page/privacy-page.component';
import { TermsPageComponent } from './pages/terms-page/terms-page.component';
import { NotFoundPageComponent } from './pages/not-found-page/not-found-page.component';
import { OfflinePageComponent } from './pages/offline-page/offline-page.component';
import { MaintenancePageComponent } from './pages/maintenance-page/maintenance-page.component';

export const routes: Routes = [
  { path: '', component: LandingPageComponent, title: 'theCode — Software Studio & Open Client Engineering' },
  { path: 'services', component: ServicesPageComponent, title: 'Services — theCode' },
  { path: 'products', component: ProductsPageComponent, title: 'Our Products — theCode' },
  { path: 'about', component: AboutPageComponent, title: 'About Us — theCode' },
  { path: 'contact', component: ContactPageComponent, title: 'Contact Us — theCode' },
  { path: 'privacy', component: PrivacyPageComponent, title: 'Privacy Policy — theCode' },
  { path: 'terms', component: TermsPageComponent, title: 'Terms of Service — theCode' },
  { path: 'offline', component: OfflinePageComponent, title: 'No Network — theCode', data: { hideChrome: true } },
  { path: 'status', component: MaintenancePageComponent, title: 'System Status — theCode', data: { hideChrome: true } },
  { path: '404', component: NotFoundPageComponent, title: '404 Not Found — theCode', data: { hideChrome: true } },
  { path: '**', component: NotFoundPageComponent, title: '404 Not Found — theCode', data: { hideChrome: true } }
];
