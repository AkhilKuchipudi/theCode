import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild
} from '@angular/core';

interface VortexStar {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  variant: number;
}

@Component({
  selector: 'app-dark-vortex-canvas',
  standalone: true,
  template: `<canvas #canvas id="dark-canvas" class="dark-vortex-canvas" aria-hidden="true"></canvas>`,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 0;
      }

      .dark-vortex-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        pointer-events: none;
      }
    `
  ]
})
export class DarkVortexCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private rafId = 0;
  private lastTs = 0;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private stars: VortexStar[] = [];
  private mouse = { x: -9999, y: -9999, active: false };
  private offsetX = 0;
  private offsetY = 0;
  private resizeObserver: ResizeObserver | null = null;

  private readonly onResize = () => this.resize();
  private readonly onMouseMove = (e: MouseEvent) => {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
    this.mouse.active = true;
  };
  private readonly onMouseLeave = () => {
    this.mouse.active = false;
  };
  private readonly onTouchMove = (e: TouchEvent) => {
    if (e.touches && e.touches.length > 0) {
      this.mouse.x = e.touches[0].clientX;
      this.mouse.y = e.touches[0].clientY;
      this.mouse.active = true;
    }
  };

  constructor(private readonly zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      const count = window.innerWidth < 768 ? 180 : 320;
      for (let i = 0; i < count; i++) {
        this.stars.push({
          angle: Math.random() * Math.PI * 2,
          radius: 0.08 + Math.random() * 0.95,
          speed: 0.0014 + Math.random() * 0.0034,
          size: 1.6 + Math.random() * 2.4,
          variant: i % 4 === 0 ? 0 : i % 3 === 0 ? 1 : 2
        });
      }

      this.resize();
      const parent = this.canvasRef.nativeElement.parentElement;
      if (parent && typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(parent);
      }

      window.addEventListener('resize', this.onResize, { passive: true });
      window.addEventListener('mousemove', this.onMouseMove, { passive: true });
      window.addEventListener('mouseleave', this.onMouseLeave);
      window.addEventListener('touchmove', this.onTouchMove, { passive: true });

      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.animate);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseleave', this.onMouseLeave);
    window.removeEventListener('touchmove', this.onTouchMove);
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    this.width = rect.width;
    this.height = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(this.width * this.dpr);
    canvas.height = Math.floor(this.height * this.dpr);
    const ctx = canvas.getContext('2d');
    ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private animate = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    const frameScale = dt * 60;

    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx || !parent) {
      this.rafId = requestAnimationFrame(this.animate);
      return;
    }

    if (this.width <= 0 || this.height <= 0) {
      this.resize();
    }

    const rect = parent.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && (Math.abs(rect.width - this.width) > 2 || Math.abs(rect.height - this.height) > 2)) {
      this.resize();
    }

    ctx.clearRect(0, 0, this.width, this.height);

    const localMX = this.mouse.x - rect.left;
    const localMY = this.mouse.y - rect.top;

    // Smoothly bend vortex center toward cursor when inside #download (from thecode_next_gen_code_platform.html)
    const inRange = this.mouse.active && localMY > -100 && localMY < this.height + 100;
    const targetOX = inRange ? (localMX - this.width * 0.65) * 0.18 : 0;
    const targetOY = inRange ? (localMY - this.height * 0.5) * 0.18 : 0;

    const follow = 1 - Math.exp(-3.8 * dt);
    this.offsetX += (targetOX - this.offsetX) * follow;
    this.offsetY += (targetOY - this.offsetY) * follow;

    const cx = this.width * 0.68 + this.offsetX;
    const cy = this.height * 0.5 + this.offsetY;
    const maxR = Math.max(this.width, this.height) * 0.72;

    const isDark =
      typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark';
    const palette = isDark
      ? ['#60A5FA', '#818CF8', '#2563EB']
      : ['#0057FF', '#4F46E5', '#1D4ED8'];
    const alphaScale = isDark ? 0.92 : 0.88;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.radius += s.speed * frameScale;
      if (s.radius > 1.05) {
        s.radius = 0.06;
        s.angle = Math.random() * Math.PI * 2;
      }

      const r = s.radius * maxR;
      const x = cx + Math.cos(s.angle) * r;
      const y = cy + Math.sin(s.angle) * r;

      // Elongated radial streak pointing outward
      const len = s.radius * 11 + 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = Math.sin(Math.min(1, s.radius) * Math.PI) * alphaScale;
      ctx.fillStyle = palette[s.variant];
      ctx.beginPath();
      ctx.roundRect(-len * 0.5, -s.size * 0.45, len, s.size * 0.9, 2);
      ctx.fill();
      ctx.restore();
    }

    this.rafId = requestAnimationFrame(this.animate);
  };
}
