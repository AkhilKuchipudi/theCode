import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ProjectModalComponent } from './components/project-modal/project-modal.component';
import { FaviconAnimatorService } from './services/favicon-animator.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ProjectModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  private readonly faviconAnimator = inject(FaviconAnimatorService);
  protected readonly title = signal('theCodeWebApp');

  ngOnInit(): void {
    this.faviconAnimator.start();
  }

  ngOnDestroy(): void {
    this.faviconAnimator.stop();
  }
}
