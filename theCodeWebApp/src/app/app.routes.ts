import { Routes } from '@angular/router';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { ServicesPageComponent } from './pages/services-page/services-page.component';
import { ProductsPageComponent } from './pages/products-page/products-page.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { ContactPageComponent } from './pages/contact-page/contact-page.component';

export const routes: Routes = [
  { path: '', component: LandingPageComponent, title: 'theCode — Software Studio & Open Client Engineering' },
  { path: 'services', component: ServicesPageComponent, title: 'Services — theCode' },
  { path: 'products', component: ProductsPageComponent, title: 'Our Products — theCode' },
  { path: 'about', component: AboutPageComponent, title: 'About Us — theCode' },
  { path: 'contact', component: ContactPageComponent, title: 'Contact Us — theCode' },
  { path: '**', redirectTo: '' }
];
