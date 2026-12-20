import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LighthouseSceneComponent } from '../../components/lighthouse-scene/lighthouse-scene.component';

@Component({
  selector: 'app-maintenance-page',
  standalone: true,
  imports: [RouterLink, LighthouseSceneComponent],
  template: `
    <app-lighthouse-scene
      code="SYSTEM STATUS"
      title="Harbor beacons online."
      description="All core hosting edges, databases, and client project channels are operating normally. Check live availability or test network fallback below."
    >
      <a routerLink="/products" class="btn-primary">Production Apps</a>
      <a routerLink="/offline" class="btn-glass">Test Offline Screen</a>
      <a routerLink="/contact" class="btn-glass">Report an Issue</a>
    </app-lighthouse-scene>
  `
})
export class MaintenancePageComponent {}
