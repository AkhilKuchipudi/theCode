import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LighthouseSceneComponent } from '../../components/lighthouse-scene/lighthouse-scene.component';
import { PlatformStateService } from '../../services/platform-state.service';

@Component({
  selector: 'app-offline-page',
  standalone: true,
  imports: [LighthouseSceneComponent],
  template: `
    <app-lighthouse-scene
      code="NO NETWORK"
      title="Connection lost at sea."
      description="Your device appears to be offline. Reconnect to Wi-Fi or mobile data so the lighthouse signal can restore live access."
      [showHomeLink]="false"
    >
      <button type="button" class="btn-primary" (click)="retryConnection()">
        {{ checking() ? 'Checking Signal...' : 'Retry Connection' }}
      </button>
      @if (dismissible) {
        <button type="button" class="btn-glass" (click)="dismissed.emit()">Continue Viewing</button>
      }
    </app-lighthouse-scene>
  `
})
export class OfflinePageComponent {
  private readonly state = inject(PlatformStateService);
  private readonly router = inject(Router);

  @Input() dismissible = false;
  @Output() dismissed = new EventEmitter<void>();

  readonly checking = signal(false);

  retryConnection(): void {
    this.checking.set(true);
    setTimeout(() => {
      this.checking.set(false);
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;
      this.state.setOnlineStatus(online);
      if (online) {
        this.state.showToast('Connection restored!');
        if (this.dismissible) {
          this.dismissed.emit();
        } else {
          this.router.navigateByUrl('/');
        }
      } else {
        this.state.showToast('Still offline — check your network connection.');
      }
    }, 350);
  }
}
