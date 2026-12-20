import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LighthouseSceneComponent } from '../../components/lighthouse-scene/lighthouse-scene.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, LighthouseSceneComponent],
  template: `
    <app-lighthouse-scene
      code="404 • NOT FOUND"
      title="Drifted off course."
      description="The page you are looking for has moved or does not exist. Use the lighthouse beam to navigate back to our products and services."
    >
      <a routerLink="/products" class="btn-primary">Browse Our Products</a>
      <a routerLink="/services" class="btn-glass">View Services</a>
      <a routerLink="/contact" class="btn-glass">Contact Studio</a>
    </app-lighthouse-scene>
  `
})
export class NotFoundPageComponent {}
