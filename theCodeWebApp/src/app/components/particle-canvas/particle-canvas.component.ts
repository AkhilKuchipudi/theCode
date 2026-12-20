import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  effect,
  inject
} from '@angular/core';
import { PlatformStateService } from '../../services/platform-state.service';

interface RGBColor {
  r: number;
  g: number;
  b: number;
}

interface MicroDot {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: RGBColor;
  phase: number;
  driftRadius: number;
  driftSpeed: number;
  baseAlpha: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  sigma: number;
  strength: number;
  speed: number;
}

@Component({
  selector: 'app-particle-canvas',
  standalone: true,
  template: `<canvas #canvas class="main-particle-canvas" aria-hidden="true"></canvas>`,
  styles: [
    `
      :host {
        display: block;
        pointer-events: none;
      }

      .main-particle-canvas {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 0;
      }
    `
  ]
})
export class ParticleCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private readonly state = inject(PlatformStateService);

  private rafId = 0;
  private lastTs = 0;
  private timeTicks = 0;
  private width = 0;
  private height = 0;
  private fieldHeight = 0;
  private dpr = 1;

  private microDots: MicroDot[] = [];
  private shockwaves: Shockwave[] = [];

  // Native cursor stays visible; pointer smoothly drives ripples
  private pointer = {
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    active: false,
    strength: 0
  };

  private readonly PALETTE: RGBColor[] = [
    { r: 0, g: 87, b: 255 },    // theCode Royal Blue
    { r: 59, g: 130, b: 246 },  // Bright Blue
    { r: 17, g: 19, b: 24 },    // Deep Obsidian
    { r: 96, g: 165, b: 250 },  // Sky Blue
    { r: 66, g: 133, b: 244 }   // Cobalt Blue
  ];

  private readonly onResize = () => this.resize();
  private readonly onMouseMove = (e: MouseEvent) => {
    if (!this.pointer.active) {
      this.pointer.smoothX = e.clientX;
      this.pointer.smoothY = e.clientY;
    }
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.active = true;
  };
  private readonly onMouseLeave = () => {
    this.pointer.active = false;
  };
  private readonly onPointerDown = (e: PointerEvent) => {
    const heroBottom = this.getHeroBottom();
    if (e.clientY <= heroBottom) {
      this.spawnShockwave(e.clientX, e.clientY + window.scrollY, 1.0);
    }
  };
  private readonly onTouchStart = (e: TouchEvent) => {
    if (e.touches && e.touches[0]) {
      const t = e.touches[0];
      this.pointer.x = t.clientX;
      this.pointer.y = t.clientY;
      this.pointer.smoothX = t.clientX;
      this.pointer.smoothY = t.clientY;
      this.pointer.active = true;
      if (t.clientY <= this.getHeroBottom()) {
        this.spawnShockwave(t.clientX, t.clientY + window.scrollY, 1.0);
      }
    }
  };
  private readonly onTouchMove = (e: TouchEvent) => {
    if (e.touches && e.touches[0]) {
      const t = e.touches[0];
      this.pointer.x = t.clientX;
      this.pointer.y = t.clientY;
      this.pointer.active = true;
    }
  };

  constructor() {
    effect(() => {
      const trig = this.state.shockwaveTrigger();
      if (trig) {
        this.spawnShockwave(trig.x, trig.y, 1.65);
      }
    });
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.pointer.x = window.innerWidth * 0.5;
      this.pointer.y = window.innerHeight * 0.35;
      this.pointer.smoothX = this.pointer.x;
      this.pointer.smoothY = this.pointer.y;

      this.resize();
      window.addEventListener('resize', this.onResize, { passive: true });
      window.addEventListener('mousemove', this.onMouseMove, { passive: true });
      window.addEventListener('mouseleave', this.onMouseLeave);
      window.addEventListener('pointerdown', this.onPointerDown, { passive: true });
      window.addEventListener('touchstart', this.onTouchStart, { passive: true });
      window.addEventListener('touchmove', this.onTouchMove, { passive: true });

      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.animate);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseleave', this.onMouseLeave);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
  }

  private getHeroBottom(): number {
    const boundary = document.getElementById('orbit-belt') ?? document.getElementById('hero');
    if (!boundary) return this.height * 0.75;
    return boundary.getBoundingClientRect().bottom;
  }

  private getHeroDocumentHeight(): number {
    const boundary = document.getElementById('orbit-belt') ?? document.getElementById('hero');
    if (!boundary) return Math.min(window.innerHeight, 760);
    return Math.max(480, boundary.offsetTop + boundary.offsetHeight);
  }

  private spawnShockwave(x: number, y: number, intensity = 1.0): void {
    this.shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius: Math.max(this.width, this.fieldHeight) * 0.55,
      speed: 7.2,
      strength: 32 * intensity,
      sigma: 52
    });
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.fieldHeight = this.getHeroDocumentHeight();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(this.width * this.dpr);
    canvas.height = Math.floor(this.height * this.dpr);
    const ctx = canvas.getContext('2d');
    ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.initMicroDotField();
  }

  /**
   * Dense jittered pinpoint micro-dot field strictly covering the header & hero region
   */
  private initMicroDotField(): void {
    this.microDots = [];
    const spacing = this.width < 640 ? 25 : 23;
    const cols = Math.ceil(this.width / spacing) + 1;
    const rows = Math.ceil(this.fieldHeight / spacing) + 1;

    let idx = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const jxRaw = Math.sin(idx * 12.9898) * 43758.5453;
        const jyRaw = Math.cos(idx * 78.233) * 24634.6345;
        const jitterX = (jxRaw - Math.floor(jxRaw)) * 10 - 5;
        const jitterY = (jyRaw - Math.floor(jyRaw)) * 10 - 5;
        const hx = col * spacing + jitterX;
        const hy = row * spacing + jitterY;

        this.microDots.push({
          homeX: hx,
          homeY: hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          radius: 0.85 + (idx % 3) * 0.22,
          color: this.PALETTE[idx % this.PALETTE.length],
          phase: idx * 0.6180339 * Math.PI * 2,
          driftRadius: 3.5 + (idx % 4) * 1.4,
          driftSpeed: 0.007 + (idx % 4) * 0.0018,
          baseAlpha: 0.26 + (idx % 4) * 0.07
        });
        idx++;
      }
    }
  }

  private animate = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    const frameScale = dt * 60;
    this.timeTicks += frameScale;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    // Only render while the header/hero region is visible in the viewport
    const scrollY = window.scrollY;
    const heroBottom = this.getHeroBottom();
    if (heroBottom <= 0) {
      this.rafId = requestAnimationFrame(this.animate);
      return;
    }

    // Silky damped cursor tracking
    const follow = 1 - Math.exp(-10 * dt);
    this.pointer.smoothX += (this.pointer.x - this.pointer.smoothX) * follow;
    this.pointer.smoothY += (this.pointer.y - this.pointer.smoothY) * follow;

    const pointerInHero = this.pointer.active && this.pointer.y <= heroBottom + 40;
    const targetStrength = pointerInHero ? 1 : 0;
    this.pointer.strength += (targetStrength - this.pointer.strength) * (1 - Math.exp(-7 * dt));

    // Advance smooth Gaussian shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].radius += this.shockwaves[i].speed * frameScale;
      if (this.shockwaves[i].radius >= this.shockwaves[i].maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    const t = this.timeTicks;
    const influenceRadius = 250;
    const springStiffness = 0.072;
    const damping = Math.pow(0.86, frameScale);
    const fadeEdge = 95;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.width, heroBottom);
    ctx.clip();

    for (let i = 0; i < this.microDots.length; i++) {
      const p = this.microDots[i];

      // Convert document-space homeY to viewport Y to check visibility inside header/hero
      const baseScreenY = p.homeY - scrollY;
      if (baseScreenY < -40 || baseScreenY > heroBottom + 40) continue;

      // Soft fade near the bottom edge of #hero
      const edgeDist = heroBottom - baseScreenY;
      const edgeFade = edgeDist < fadeEdge ? Math.max(0, edgeDist / fadeEdge) : 1;
      if (edgeFade <= 0.01) continue;

      // 1. Calm zero-gravity ambient float in document coordinates
      const floatX = Math.cos(t * p.driftSpeed + p.phase) * p.driftRadius;
      const floatY = Math.sin(t * p.driftSpeed * 1.15 + p.phase) * p.driftRadius;

      let targetX = p.homeX + floatX;
      let targetY = p.homeY + floatY;
      let dynamicAlpha = p.baseAlpha;
      let dynamicScale = 1.0;

      // 2. Silky quintic-falloff cursor harmonic ripples
      if (this.pointer.strength > 0.01) {
        const dx = targetX - this.pointer.smoothX;
        const dy = (targetY - scrollY) - this.pointer.smoothY;
        const dist = Math.hypot(dx, dy);

        if (dist < influenceRadius && dist > 0.001) {
          const norm = 1 - dist / influenceRadius;
          // Quintic C2 smoothstep for zero sharp edges
          const falloff = norm * norm * norm * (norm * (norm * 6 - 15) + 10) * this.pointer.strength;
          const waveAngle = dist * 0.042 - t * 0.075;
          const rippleWave = Math.sin(waveAngle) * 11 * falloff;
          const pushDist = falloff * 38 + rippleWave;

          const ux = dx / dist;
          const uy = dy / dist;
          targetX += ux * pushDist - uy * rippleWave * 0.18;
          targetY += uy * pushDist + ux * rippleWave * 0.18;

          const crest = Math.max(0, Math.sin(waveAngle));
          dynamicAlpha = Math.min(0.95, dynamicAlpha + falloff * (0.34 + crest * 0.25));
          dynamicScale += falloff * (0.28 + crest * 0.22);
        }
      }

      // 3. Smooth Gaussian click shockwaves (document coordinates)
      for (let s = 0; s < this.shockwaves.length; s++) {
        const wave = this.shockwaves[s];
        const sdx = targetX - wave.x;
        const sdy = targetY - wave.y;
        const sdist = Math.hypot(sdx, sdy);
        const diff = sdist - wave.radius;

        if (Math.abs(diff) < wave.sigma * 2.5 && sdist > 0.001) {
          const gaussian = Math.exp(-(diff * diff) / (2 * wave.sigma * wave.sigma));
          const progressFade = Math.max(0, 1 - wave.radius / wave.maxRadius);
          const impulse = gaussian * wave.strength * progressFade;

          targetX += (sdx / sdist) * impulse;
          targetY += (sdy / sdist) * impulse;
          dynamicAlpha = Math.min(0.95, dynamicAlpha + gaussian * 0.36 * progressFade);
          dynamicScale += gaussian * 0.28 * progressFade;
        }
      }

      // 4. Smooth spring integration in document space
      p.vx = (p.vx + (targetX - p.x) * springStiffness * frameScale) * damping;
      p.vy = (p.vy + (targetY - p.y) * springStiffness * frameScale) * damping;
      p.x += p.vx * frameScale;
      p.y += p.vy * frameScale;

      const drawY = p.y - scrollY;
      const { r, g, b } = p.color;
      ctx.beginPath();
      ctx.arc(p.x, drawY, p.radius * dynamicScale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${(dynamicAlpha * edgeFade).toFixed(3)})`;
      ctx.fill();
    }

    ctx.restore();
    this.rafId = requestAnimationFrame(this.animate);
  };
}
