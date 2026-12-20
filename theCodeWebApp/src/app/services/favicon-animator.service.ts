import { Injectable, NgZone, OnDestroy, inject } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FaviconAnimatorService implements OnDestroy {
  private readonly ngZone = inject(NgZone);

  private timerId: ReturnType<typeof setInterval> | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private linkEl: HTMLLinkElement | null = null;
  private phase = 0;

  private readonly palette = [
    '#4285F4',
    '#00D4FF',
    '#34A853',
    '#00E5A3',
    '#FBBC05',
    '#FF6B4A',
    '#EA4335',
    '#7C3AED'
  ];

  start(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (this.timerId !== null) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const existing = document.getElementById('appFavicon') as HTMLLinkElement | null;
    if (existing) {
      this.linkEl = existing;
    } else {
      const link = document.createElement('link');
      link.id = 'appFavicon';
      link.rel = 'icon';
      document.head.appendChild(link);
      this.linkEl = link;
    }

    this.canvas = canvas;
    this.ctx = ctx;

    this.ngZone.runOutsideAngular(() => {
      this.renderFrame();
      this.timerId = setInterval(() => {
        if (!document.hidden) {
          this.phase += 0.032;
          this.renderFrame();
        }
      }, 85);
    });
  }

  stop(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private renderFrame(): void {
    const ctx = this.ctx;
    const canvas = this.canvas;
    const link = this.linkEl;
    if (!ctx || !canvas || !link) return;

    const size = 64;
    const s = size / 32;
    const t = this.phase;
    const shift = (t * 0.14) % 1;

    ctx.clearRect(0, 0, size, size);
    ctx.save();

    // Circular badge clip
    ctx.beginPath();
    ctx.arc(32, 32, 30.8, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Seamless circular flowing spectrum across diagonal angle oscillating subtly like liquid wave
    const angle = Math.sin(t * 0.7) * 0.45 + 0.35;
    const dx = Math.cos(angle) * 64;
    const dy = Math.sin(angle) * 64;
    const startX = -dx * shift;
    const startY = 32 - dy * 0.5 - dy * shift * 0.25;

    const baseGrad = ctx.createLinearGradient(startX, startY, startX + dx * 2, startY + dy * 2);
    const totalStops = this.palette.length;
    for (let cycle = 0; cycle < 2; cycle++) {
      for (let i = 0; i < totalStops; i++) {
        const pos = (cycle * 0.5) + (i / totalStops) * 0.5;
        baseGrad.addColorStop(Math.min(1, pos), this.palette[i]);
      }
    }
    baseGrad.addColorStop(1, this.palette[0]);

    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Two orbiting soft radial color pools inside circle for authentic wavy pigment blend
    const bx1 = 32 + Math.cos(t * 1.1) * 16;
    const by1 = 32 + Math.sin(t * 0.9) * 16;
    const pool1 = ctx.createRadialGradient(bx1, by1, 2, bx1, by1, 34);
    pool1.addColorStop(0, 'rgba(0, 212, 255, 0.55)');
    pool1.addColorStop(1, 'rgba(0, 212, 255, 0)');
    ctx.fillStyle = pool1;
    ctx.fillRect(0, 0, size, size);

    const bx2 = 32 + Math.cos(t * 0.85 + Math.PI) * 16;
    const by2 = 32 + Math.sin(t * 1.15 + Math.PI) * 16;
    const pool2 = ctx.createRadialGradient(bx2, by2, 2, bx2, by2, 34);
    pool2.addColorStop(0, 'rgba(251, 188, 5, 0.48)');
    pool2.addColorStop(1, 'rgba(251, 188, 5, 0)');
    ctx.fillStyle = pool2;
    ctx.fillRect(0, 0, size, size);

    // Subtle edge vignette for contrast
    const vignette = ctx.createRadialGradient(32, 32, 16, 32, 32, 32);
    vignette.addColorStop(0, 'rgba(5, 5, 7, 0)');
    vignette.addColorStop(1, 'rgba(5, 5, 7, 0.24)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, size, size);

    ctx.restore();

    // Draw bold '{ }' braces on top (halo + crisp white)
    this.traceBraces(ctx, s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(9, 11, 18, 0.72)';
    ctx.lineWidth = 5.2 * s;
    ctx.stroke();

    this.traceBraces(ctx, s);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.0 * s;
    ctx.stroke();

    link.type = 'image/png';
    link.href = canvas.toDataURL('image/png');
  }

  private traceBraces(ctx: CanvasRenderingContext2D, s: number): void {
    ctx.beginPath();
    // Left '{'
    ctx.moveTo(13.5 * s, 7.5 * s);
    ctx.bezierCurveTo(10.2 * s, 7.5 * s, 9.5 * s, 8.8 * s, 9.5 * s, 11.2 * s);
    ctx.lineTo(9.5 * s, 13.5 * s);
    ctx.bezierCurveTo(9.5 * s, 15.0 * s, 8.2 * s, 15.8 * s, 6.4 * s, 16.0 * s);
    ctx.bezierCurveTo(8.2 * s, 16.2 * s, 9.5 * s, 17.0 * s, 9.5 * s, 18.5 * s);
    ctx.lineTo(9.5 * s, 20.8 * s);
    ctx.bezierCurveTo(9.5 * s, 23.2 * s, 10.2 * s, 24.5 * s, 13.5 * s, 24.5 * s);

    // Right '}'
    ctx.moveTo(18.5 * s, 7.5 * s);
    ctx.bezierCurveTo(21.8 * s, 7.5 * s, 22.5 * s, 8.8 * s, 22.5 * s, 11.2 * s);
    ctx.lineTo(22.5 * s, 13.5 * s);
    ctx.bezierCurveTo(22.5 * s, 15.0 * s, 23.8 * s, 15.8 * s, 25.6 * s, 16.0 * s);
    ctx.bezierCurveTo(23.8 * s, 16.2 * s, 22.5 * s, 17.0 * s, 22.5 * s, 18.5 * s);
    ctx.lineTo(22.5 * s, 20.8 * s);
    ctx.bezierCurveTo(22.5 * s, 23.2 * s, 21.8 * s, 24.5 * s, 18.5 * s, 24.5 * s);
  }
}
