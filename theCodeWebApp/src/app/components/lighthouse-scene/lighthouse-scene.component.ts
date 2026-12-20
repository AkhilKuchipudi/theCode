import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { RouterLink } from '@angular/router';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface InteractiveStar {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: RGB;
  phase: number;
  driftRadius: number;
  driftSpeed: number;
  twinkleSpeed: number;
  baseAlpha: number;
  crossGlint: boolean;
}

interface StarShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  sigma: number;
  strength: number;
  speed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

interface CloudBank {
  nx: number;
  ny: number;
  wRatio: number;
  hRatio: number;
  speed: number;
  density: number;
  seed: number;
}

interface SprayDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  mist: boolean;
  alphaScale: number;
}

interface WakePatch {
  x: number;
  yOffset: number;
  vx: number;
  spreadRate: number;
  radius: number;
  life: number;
  maxLife: number;
  wobble: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  seed: number;
}

interface SeaBird {
  nx: number;
  ny: number;
  speed: number;
  wingPhase: number;
  scale: number;
  depth: number;
}

interface GerstnerWave {
  wavelength: number;
  amp: number;
  speed: number;
  steepness: number;
  phase0: number;
}

interface GlitterSeed {
  row: number;
  u: number;
  phase: number;
  size: number;
  flickerSpeed: number;
}

export type SceneSkyMode = 'day' | 'night';

export function resolveSkyModeFromHour(hour: number): SceneSkyMode {
  return hour >= 6 && hour < 19 ? 'day' : 'night';
}

const GERSTNER_SPECTRUM: GerstnerWave[] = [
  { wavelength: 290, amp: 6.2, speed: 1.05, steepness: 0.42, phase0: 0.4 },
  { wavelength: 165, amp: 3.8, speed: 1.48, steepness: 0.36, phase0: 1.7 },
  { wavelength: 94, amp: 2.1, speed: 2.02, steepness: 0.3, phase0: 3.1 },
  { wavelength: 52, amp: 1.1, speed: 2.74, steepness: 0.24, phase0: 0.9 },
  { wavelength: 29, amp: 0.48, speed: 3.65, steepness: 0.18, phase0: 4.5 }
];

@Component({
  selector: 'app-lighthouse-scene',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="scene-stage-full" [class.scene-stage-full--day]="activeSky() === 'day'">
      <canvas #sceneCanvas class="lighthouse-canvas" aria-hidden="true"></canvas>

      <div class="scene-overlay scene-overlay--full">
        <div class="scene-topbar">
          <div class="scene-time-pill">
            <span class="beacon-dot"></span>
            <span>{{ activeSky() === 'night' ? 'Night Watch' : 'Daylight Watch' }} &bull; {{ localTimeLabel() }}</span>
          </div>

          <button type="button" class="scene-mode-btn" (click)="togglePreviewMode()">
            @if (activeSky() === 'night') {
              Switch to Day Sky
            } @else {
              Switch to Night Sky
            }
          </button>
        </div>

        <div class="scene-copy">
          <span class="scene-code">{{ code }}</span>
          <h1 class="scene-title">{{ title }}</h1>
          <p class="scene-desc">{{ description }}</p>

          <div class="scene-actions">
            <ng-content />
            @if (showHomeLink) {
              <a routerLink="/" class="scene-home-link">Back to Harbor (Home) &rarr;</a>
            }
          </div>
        </div>
      </div>
    </main>
  `
})
export class LighthouseSceneComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);

  @ViewChild('sceneCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  @Input({ required: true }) code!: string;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
  @Input() showHomeLink = true;

  readonly overrideSky = signal<SceneSkyMode | null>(null);
  readonly currentHour = signal<number>(new Date().getHours());
  readonly localTimeLabel = signal<string>('');
  readonly activeSky = computed<SceneSkyMode>(
    () => this.overrideSky() ?? resolveSkyModeFromHour(this.currentHour())
  );

  private rafId = 0;
  private resizeObserver: ResizeObserver | null = null;
  private clockTimer: ReturnType<typeof setInterval> | null = null;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private timeSec = 0;
  private ticks = 0;
  private lastTs = 0;
  private nextMeteorIn = 3.8;

  // Cached procedural offscreen textures (avoid flat plastic fills)
  private grainPattern: CanvasPattern | null = null;
  private woodPattern: CanvasPattern | null = null;
  private rockPattern: CanvasPattern | null = null;

  // Coupled 4-DOF hull hydrodynamics (heave, pitch, surge, heel + pendulum lantern)
  private boatReady = false;
  private boatY = 0;
  private boatVy = 0;
  private boatPitch = 0;
  private boatPitchVel = 0;
  private boatSurge = 0;
  private boatSurgeVel = 0;
  private boatHeel = 0;
  private prevPitchVel = 0;
  private prevSurgeVel = 0;
  private lanternAngle = 0;
  private lanternVel = 0;
  private wakeSpawnTimer = 0;
  private smokeSpawnTimer = 0;
  private surfSpawnTimer = 0;
  private bowSprayTimer = 0;

  // Multi-node cloth ribbon angles for pennants
  private readonly mainPennantNodes = new Float32Array(10);
  private readonly ensignNodes = new Float32Array(8);

  // Scene particles & atmosphere
  private stars: InteractiveStar[] = [];
  private shockwaves: StarShockwave[] = [];
  private meteors: ShootingStar[] = [];
  private clouds: CloudBank[] = [];
  private sprays: SprayDrop[] = [];
  private wakePatches: WakePatch[] = [];
  private smokePuffs: SmokePuff[] = [];
  private birds: SeaBird[] = [];
  private glitters: GlitterSeed[] = [];

  private pointer = {
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    active: false,
    strength: 0
  };

  private readonly starPalette: RGB[] = [
    { r: 255, g: 255, b: 255 },
    { r: 214, g: 230, b: 255 },
    { r: 165, g: 204, b: 255 },
    { r: 255, g: 244, b: 214 },
    { r: 125, g: 185, b: 250 }
  ];

  private readonly onResize = () => this.resize();
  private readonly onMouseMove = (e: MouseEvent) => {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    if (!this.pointer.active) {
      this.pointer.smoothX = lx;
      this.pointer.smoothY = ly;
    }
    this.pointer.x = lx;
    this.pointer.y = ly;
    this.pointer.active = true;
  };
  private readonly onMouseLeave = () => {
    this.pointer.active = false;
  };
  private readonly onPointerDown = (e: PointerEvent) => {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.shockwaves.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      radius: 8,
      maxRadius: Math.max(this.width, this.height) * 0.52,
      speed: 7.2,
      strength: 32,
      sigma: 56
    });
  };

  ngOnInit(): void {
    this.syncClock();
    this.clockTimer = setInterval(() => this.syncClock(), 30000);
  }

  ngAfterViewInit(): void {
    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      nx: i * 0.19 - 0.08,
      ny: 0.1 + (i % 4) * 0.095,
      wRatio: 0.24 + (i % 3) * 0.09,
      hRatio: 0.075 + (i % 3) * 0.032,
      speed: 0.0028 + (i % 4) * 0.0014,
      density: 0.42 + (i % 3) * 0.16,
      seed: i * 3.17 + 0.5
    }));

    this.birds = Array.from({ length: 7 }, (_, i) => ({
      nx: 0.14 + i * 0.14,
      ny: 0.17 + (i % 3) * 0.075,
      speed: 0.013 + (i % 3) * 0.006,
      wingPhase: i * 1.48,
      scale: 0.5 + (i % 3) * 0.26,
      depth: 0.45 + (i % 3) * 0.27
    }));

    this.glitters = Array.from({ length: 240 }, (_, i) => {
      const h1 = this.hash(i * 12.9898 + 1.1);
      const h2 = this.hash(i * 78.233 + 2.3);
      const h3 = this.hash(i * 39.425 + 4.7);
      return {
        row: Math.pow(h1, 0.72),
        u: (h2 * 2 - 1) * (0.28 + Math.pow(h1, 0.9) * 0.95),
        phase: h3 * Math.PI * 2,
        size: 0.65 + this.hash(i * 91.7) * 1.35,
        flickerSpeed: 2.2 + h3 * 4.5
      };
    });

    this.ngZone.runOutsideAngular(() => {
      this.initProceduralTextures();
      this.resize();
      const parent = this.canvasRef.nativeElement.parentElement;
      if (parent && typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(parent);
      }
      window.addEventListener('resize', this.onResize, { passive: true });
      window.addEventListener('mousemove', this.onMouseMove, { passive: true });
      window.addEventListener('mouseleave', this.onMouseLeave);
      window.addEventListener('pointerdown', this.onPointerDown, { passive: true });

      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.animate);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    if (this.clockTimer) clearInterval(this.clockTimer);
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onResize);
      window.removeEventListener('mousemove', this.onMouseMove);
      window.removeEventListener('mouseleave', this.onMouseLeave);
      window.removeEventListener('pointerdown', this.onPointerDown);
    }
  }

  togglePreviewMode(): void {
    this.overrideSky.set(this.activeSky() === 'night' ? 'day' : 'night');
  }

  private hash(seed: number): number {
    const s = Math.sin(seed) * 43758.5453123;
    return s - Math.floor(s);
  }

  private syncClock(): void {
    const now = new Date();
    this.currentHour.set(now.getHours());
    this.localTimeLabel.set(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }

  private initProceduralTextures(): void {
    const mainCtx = this.canvasRef.nativeElement.getContext('2d');
    if (!mainCtx || typeof document === 'undefined') return;

    // 1. Filmic atmospheric grain tile
    const grain = document.createElement('canvas');
    grain.width = 160;
    grain.height = 160;
    const gCtx = grain.getContext('2d');
    if (gCtx) {
      const img = gCtx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(this.hash(i * 0.731) * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 14;
      }
      gCtx.putImageData(img, 0, 0);
      this.grainPattern = mainCtx.createPattern(grain, 'repeat');
    }

    // 2. Fine weathered mahogany/oak wood-grain tile
    const wood = document.createElement('canvas');
    wood.width = 128;
    wood.height = 64;
    const wCtx = wood.getContext('2d');
    if (wCtx) {
      wCtx.fillStyle = 'rgba(0,0,0,0)';
      wCtx.fillRect(0, 0, 128, 64);
      for (let y = 0; y < 64; y += 2) {
        const shade = this.hash(y * 19.3);
        wCtx.strokeStyle =
          shade > 0.5 ? `rgba(255, 214, 170, ${(0.04 + shade * 0.05).toFixed(3)})` : `rgba(18, 8, 2, ${(0.1 + shade * 0.14).toFixed(3)})`;
        wCtx.lineWidth = 1;
        wCtx.beginPath();
        for (let x = 0; x <= 128; x += 8) {
          const wy = y + Math.sin(x * 0.09 + y * 0.3) * 0.9;
          if (x === 0) wCtx.moveTo(x, wy);
          else wCtx.lineTo(x, wy);
        }
        wCtx.stroke();
      }
      this.woodPattern = mainCtx.createPattern(wood, 'repeat');
    }

    // 3. Speckled granite/masonry texture tile
    const rock = document.createElement('canvas');
    rock.width = 96;
    rock.height = 96;
    const rCtx = rock.getContext('2d');
    if (rCtx) {
      for (let i = 0; i < 420; i++) {
        const rx = this.hash(i * 11.7) * 96;
        const ry = this.hash(i * 29.1) * 96;
        const rad = 0.6 + this.hash(i * 41.3) * 1.6;
        const light = this.hash(i * 53.9) > 0.5;
        rCtx.fillStyle = light ? 'rgba(226, 232, 240, 0.08)' : 'rgba(2, 6, 14, 0.16)';
        rCtx.fillRect(rx, ry, rad, rad);
      }
      this.rockPattern = mainCtx.createPattern(rock, 'repeat');
    }
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.parentElement?.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect?.width || window.innerWidth));
    this.height = Math.max(540, Math.round(rect?.height || window.innerHeight));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    const ctx = canvas.getContext('2d');
    ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.initHeroStyleStarField();
  }

  private initHeroStyleStarField(): void {
    this.stars = [];
    const horizonY = this.height * 0.56;
    const spacing = this.width < 640 ? 30 : 27;
    const cols = Math.ceil(this.width / spacing) + 1;
    const rows = Math.ceil(horizonY / spacing) + 1;

    let idx = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const keep = this.hash(idx * 91.731);
        if (keep > 0.68 && idx % 6 !== 0) {
          idx++;
          continue;
        }
        const hx = col * spacing + this.hash(idx * 12.9898) * 22 - 11;
        const hy = row * spacing + this.hash(idx * 78.233) * 20 - 10;
        const bright = this.hash(idx * 31.415);

        this.stars.push({
          homeX: hx,
          homeY: hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          radius: 0.55 + Math.pow(bright, 2.2) * 1.45,
          color: this.starPalette[idx % this.starPalette.length],
          phase: idx * 0.6180339 * Math.PI * 2,
          driftRadius: 2.0 + (idx % 4) * 0.85,
          driftSpeed: 0.0045 + (idx % 4) * 0.0014,
          twinkleSpeed: 0.9 + (idx % 5) * 0.38,
          baseAlpha: 0.24 + bright * 0.62,
          crossGlint: bright > 0.92
        });
        idx++;
      }
    }
  }

  /**
   * Multi-component Gerstner ocean spectrum evaluator.
   * Returns vertical surface elevation η(x,t), horizontal orbital displacement ξ,
   * local wave slope ∂η/∂x, vertical wave velocity ∂η/∂t, and crest steepness [0..1].
   */
  private evalGerstner(
    x: number,
    t: number,
    depthScale: number,
    ampScale: number
  ): { y: number; dx: number; slope: number; vy: number; crest: number } {
    let y = 0;
    let dx = 0;
    let slope = 0;
    let vy = 0;
    let crestSum = 0;
    let maxAmp = 0;
    const freqScale = 1 / Math.max(0.28, 0.32 + depthScale * 0.92);

    for (let i = 0; i < GERSTNER_SPECTRUM.length; i++) {
      const wv = GERSTNER_SPECTRUM[i];
      const k = ((Math.PI * 2) / wv.wavelength) * freqScale;
      const a = wv.amp * ampScale * (0.28 + depthScale * 0.95);
      // Waves travel steadily right-to-left past the vessel heading toward the lighthouse
      const omega = wv.speed * Math.sqrt(freqScale * 0.72 + 0.28);
      const theta = k * x + omega * t + wv.phase0;
      const s = Math.sin(theta);
      const c = Math.cos(theta);

      // Sharper crests & flatter troughs via positive upward orbital displacement
      y -= a * s + a * wv.steepness * 0.32 * (c * c - 0.5);
      dx += a * wv.steepness * c;
      slope -= a * k * c;
      vy -= a * omega * c;
      crestSum += Math.max(0, s) * a;
      maxAmp += a;
    }

    const crest = maxAmp > 0.001 ? Math.pow(crestSum / maxAmp, 1.55) : 0;
    return { y, dx, slope, vy, crest };
  }

  private sampleSurfaceY(x: number, baseY: number, depthScale: number, t: number, ampScale = 1): number {
    return baseY + this.evalGerstner(x, t, depthScale, ampScale).y;
  }

  private animate = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    const frameScale = dt * 60;
    this.timeSec += dt;
    this.ticks += frameScale;

    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.drawScene(ctx, dt, frameScale);
    this.rafId = requestAnimationFrame(this.animate);
  };

  /**
   * Integrates real displacement-hull forces using 5 hull buoyancy stations
   * (stern quarter → midship → forefoot bow), producing realistic bow-first crest lift,
   * orbital surge push, inertial pitch lag, gust heel, and gimbaled lantern swing.
   */
  private stepBoatPhysics(
    boatBaseX: number,
    boatBaseY: number,
    boatScale: number,
    depthScale: number,
    windGust: number,
    dt: number,
    t: number
  ): { waveVyBow: number; crestBow: number; hullDip: number } {
    const stations = [-68, -34, 0, 34, 68]; // stern to bow in boat-local coords
    const weights = [0.85, 1.15, 1.35, 1.05, 0.72]; // finer bow entry resists less than midbody

    if (!this.boatReady) {
      const initSurf = this.evalGerstner(boatBaseX, t, depthScale, 1.05);
      this.boatY = boatBaseY + initSurf.y;
      this.boatVy = 0;
      this.boatPitch = Math.atan(initSurf.slope) * 0.55;
      this.boatPitchVel = 0;
      this.boatSurge = 0;
      this.boatSurgeVel = 0;
      this.boatReady = true;
    }

    let heaveForce = 0;
    let pitchTorque = 0;
    let orbitalPush = 0;
    let weightSum = 0;
    let waveVyBow = 0;
    let crestBow = 0;
    let hullDip = 0;

    for (let i = 0; i < stations.length; i++) {
      const sxLocal = stations[i] * boatScale;
      const sxWorld = boatBaseX + this.boatSurge + sxLocal;
      const surf = this.evalGerstner(sxWorld, t, depthScale, 1.05);
      const waterY = boatBaseY + surf.y;
      const hullWaterlineY = this.boatY + sxLocal * Math.sin(this.boatPitch);
      // Positive submergence means water is ABOVE the vessel's design waterline (upward buoyancy!)
      const submergence = hullWaterlineY - waterY;

      heaveForce += submergence * weights[i];
      pitchTorque += submergence * (stations[i] / 68) * weights[i];
      orbitalPush += surf.slope * 18 * weights[i];
      weightSum += weights[i];

      if (i === 4) {
        waveVyBow = surf.vy;
        crestBow = surf.crest;
        hullDip = Math.max(0, submergence);
      }
    }

    const avgBuoyancy = heaveForce / weightSum;
    const avgTorque = pitchTorque / weightSum;
    const avgOrbital = orbitalPush / weightSum;

    // Added-mass damped spring-buoyancy differential equations
    const heaveAccel = -avgBuoyancy * 22.0 - this.boatVy * 4.4;
    this.boatVy += heaveAccel * dt;
    this.boatY += this.boatVy * dt;

    // Bow-up/down rotational inertia + subtle gust bow-dip moment
    const gustTrim = (windGust - 0.65) * 0.04;
    const pitchAccel = -avgTorque * 0.145 + gustTrim - this.boatPitch * 8.2 - this.boatPitchVel * 3.1;
    this.boatPitchVel += pitchAccel * dt;
    this.boatPitch = Math.max(-0.22, Math.min(0.22, this.boatPitch + this.boatPitchVel * dt));

    // Gentle orbital wave surge + forward sail headway drive into oncoming swells
    const sailDrive = (windGust - 0.62) * 14;
    const surgeAccel = (sailDrive - avgOrbital) - this.boatSurge * 0.72 - this.boatSurgeVel * 1.4;
    this.boatSurgeVel += surgeAccel * dt;
    this.boatSurge = Math.max(-18, Math.min(22, this.boatSurge + this.boatSurgeVel * dt));

    // Pseudo-3D heel away from wind gusts (subtle vertical mast foreshortening)
    const targetHeel = 0.06 + windGust * 0.13 + Math.sin(t * 0.85) * 0.025;
    this.boatHeel += (targetHeel - this.boatHeel) * (1 - Math.exp(-3.0 * dt));

    // Real angular/linear acceleration driving the pendulum bow lantern gimbal
    const pitchAcc = (this.boatPitchVel - this.prevPitchVel) / dt;
    const surgeAcc = (this.boatSurgeVel - this.prevSurgeVel) / dt;
    this.prevPitchVel = this.boatPitchVel;
    this.prevSurgeVel = this.boatSurgeVel;

    const lanternDrive = -Math.sin(this.lanternAngle + this.boatPitch) * 26 - pitchAcc * 0.45 + surgeAcc * 0.012;
    this.lanternVel += (lanternDrive - this.lanternVel * 2.4) * dt;
    this.lanternAngle = Math.max(-0.42, Math.min(0.42, this.lanternAngle + this.lanternVel * dt));

    return { waveVyBow, crestBow, hullDip };
  }

  private stepClothRibbon(nodes: Float32Array, windSpeed: number, phaseOffset: number, dt: number): void {
    const t = this.timeSec;
    nodes[0] = 0;
    for (let i = 1; i < nodes.length; i++) {
      const frac = i / (nodes.length - 1);
      const travelingWave = Math.sin(t * (7.5 + windSpeed * 4.5) - i * 0.72 + phaseOffset);
      const target = travelingWave * frac * (0.14 + windSpeed * 0.24) + (this.boatPitch * -0.35);
      const follow = 1 - Math.exp(-(10 + (1 - frac) * 14) * dt);
      nodes[i] += (target - nodes[i]) * follow;
    }
  }

  private drawScene(ctx: CanvasRenderingContext2D, dt: number, frameScale: number): void {
    const w = this.width;
    const h = this.height;
    const t = this.timeSec;
    const isNight = this.activeSky() === 'night';
    const hour = this.currentHour();
    const isGoldenHour = !isNight && this.overrideSky() === null && (hour <= 7 || hour >= 17);
    const horizonY = h * 0.56;

    // Turbulent natural wind gust envelope (slow swell + crisp puffs)
    const windGust = Math.max(
      0.32,
      Math.min(1.25, 0.72 + 0.24 * Math.sin(t * 0.55) + 0.16 * Math.sin(t * 1.37 + 1.1) + 0.08 * Math.sin(t * 2.9 + 0.3))
    );
    this.stepClothRibbon(this.mainPennantNodes, windGust, 0, dt);
    this.stepClothRibbon(this.ensignNodes, windGust, 1.9, dt);

    ctx.clearRect(0, 0, w, h);

    // 1. Atmospheric Sky Gradient (rich nocturnal charcoal-navy / golden dusk / crisp marine sky)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    if (isNight) {
      skyGrad.addColorStop(0, '#010308');
      skyGrad.addColorStop(0.28, '#030815');
      skyGrad.addColorStop(0.62, '#07142b');
      skyGrad.addColorStop(0.88, '#0d2244');
      skyGrad.addColorStop(1, '#163059');
    } else if (isGoldenHour) {
      skyGrad.addColorStop(0, '#172a52');
      skyGrad.addColorStop(0.35, '#6b3850');
      skyGrad.addColorStop(0.66, '#c7613d');
      skyGrad.addColorStop(0.88, '#f0a66a');
      skyGrad.addColorStop(1, '#fde3b4');
    } else {
      skyGrad.addColorStop(0, '#0c4a6e');
      skyGrad.addColorStop(0.4, '#0284c7');
      skyGrad.addColorStop(0.78, '#7dd3fc');
      skyGrad.addColorStop(1, '#dceff9');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 4);

    // Subtle atmospheric sky-glow above moon/sun horizon
    const skySrcX = isNight ? w * 0.16 : w * 0.17;
    const skySrcY = isGoldenHour ? h * 0.33 : h * 0.19;
    const horizonGlow = ctx.createRadialGradient(skySrcX, horizonY, 20, skySrcX, horizonY, w * 0.65);
    if (isNight) {
      horizonGlow.addColorStop(0, 'rgba(96, 145, 224, 0.14)');
      horizonGlow.addColorStop(0.5, 'rgba(30, 64, 128, 0.06)');
      horizonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else if (isGoldenHour) {
      horizonGlow.addColorStop(0, 'rgba(255, 205, 130, 0.42)');
      horizonGlow.addColorStop(1, 'rgba(255, 160, 100, 0)');
    } else {
      horizonGlow.addColorStop(0, 'rgba(255, 250, 232, 0.44)');
      horizonGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, 0, w, horizonY + 4);

    if (isNight) {
      this.drawNightSky(ctx, w, h, horizonY, skySrcX, skySrcY, dt, frameScale, t);
    } else {
      this.drawDaySky(ctx, w, h, horizonY, skySrcX, skySrcY, isGoldenHour, t);
    }

    // Distant foggy coastal mountain silhouette fading into sea mist
    this.drawDistantCoast(ctx, w, horizonY, isNight, isGoldenHour);

    // 2. Lighthouse Position & Real 360° Rotating Fresnel Optic
    const lhX = w * 0.845;
    const lhCliffTopY = horizonY + h * 0.015;
    const lhBaseY = horizonY + h * 0.088;
    const towerH = Math.min(248, Math.max(145, h * 0.33));
    const lanternY = lhCliffTopY - towerH - 6;

    // True continuous 360° Fresnel optic rotation with twin 180°-opposite lenses.
    // Every ~6 seconds a full beam sweeps gracefully across the harbor & boat.
    const azimuth = t * 0.52 + Math.PI * 0.88;
    const beamProjX = Math.cos(azimuth);
    const beamDepthZ = Math.sin(azimuth); // +1 facing camera, -1 behind tower
    const oppProjX = -beamProjX;
    const oppDepthZ = -beamDepthZ;
    const beamLen = Math.max(w, h) * 0.98;

    // Illumination sweeping across the wooden ketch from whichever twin lens points left
    const primaryHit = Math.max(0, -beamProjX - 0.3) * (1 - Math.abs(beamDepthZ) * 0.7);
    const oppHit = Math.max(0, -oppProjX - 0.3) * (1 - Math.abs(oppDepthZ) * 0.7) * 0.45;
    const lhHit = isNight ? Math.min(1, Math.max(primaryHit, oppHit) * 1.65) : 0;

    // 3. Perspective-foreshortened Deep Ocean Backdrop + Specular Horizon Sheen
    const activeLeftProj = beamProjX < oppProjX ? beamProjX : oppProjX;
    const activeLeftDepth = beamProjX < oppProjX ? beamDepthZ : oppDepthZ;
    this.drawOceanBaseAndHorizon(
      ctx,
      w,
      h,
      horizonY,
      skySrcX,
      lhX,
      activeLeftProj,
      activeLeftDepth,
      isNight,
      isGoldenHour,
      t
    );

    // Rear Fresnel beams (continuously depth-sorted behind the tower with zero pop!)
    if (isNight) {
      if (beamDepthZ < 0) {
        this.drawVolumetricFresnelBeam(ctx, lhX, lanternY, beamLen, beamProjX, beamDepthZ, 0.85, t);
      }
      if (oppDepthZ < 0) {
        this.drawVolumetricFresnelBeam(ctx, lhX, lanternY, beamLen * 0.82, oppProjX, oppDepthZ, 0.42, t);
      }
    }

    // Far ocean wave strips behind the cliff rocks (depths 0..0.34)
    this.drawOceanBandLayers(ctx, w, h, horizonY, skySrcX, lhX, activeLeftProj, lhHit, isNight, isGoldenHour, t, 0, 10, 22);

    // 4. Massive Coastal Cliff Headland, Keeper's Cottage, Smoke & Smeaton-Curved Lighthouse
    this.updateAndDrawChimneySmoke(ctx, lhX + 58, lhCliffTopY - 26, dt, isNight);
    this.drawHeadlandAndLighthouse(
      ctx,
      w,
      lhX,
      lhCliffTopY,
      lhBaseY,
      towerH,
      lanternY,
      Math.max(beamDepthZ, oppDepthZ * 0.65),
      skySrcX,
      isNight,
      isGoldenHour,
      t,
      dt
    );

    // Foreground Fresnel beams sweeping cleanly in front of tower & humid sea mist
    if (isNight) {
      if (beamDepthZ >= 0) {
        this.drawVolumetricFresnelBeam(ctx, lhX, lanternY, beamLen, beamProjX, beamDepthZ, 1.0, t);
      }
      if (oppDepthZ >= 0) {
        this.drawVolumetricFresnelBeam(ctx, lhX, lanternY, beamLen * 0.82, oppProjX, oppDepthZ, 0.48, t);
      }
      this.drawFresnelLensBloom(ctx, lhX, lanternY, Math.max(beamDepthZ, oppDepthZ * 0.72), t);
    }

    // Mid ocean waves behind the vessel (layers 10..15)
    this.drawOceanBandLayers(ctx, w, h, horizonY, skySrcX, lhX, activeLeftProj, lhHit, isNight, isGoldenHour, t, 10, 15, 22);

    // 5. Coupled Real-World Hydrodynamics & Classic Wooden Gaff Ketch
    const boatScale = Math.min(1.22, Math.max(0.72, Math.min(w / 1060, h / 670)));
    const boatAnchorX = w >= 1024 ? w * 0.535 : w * 0.5;
    const boatDepth = 0.62;
    const boatBaseY = horizonY + (h - horizonY) * 0.48;
    const { waveVyBow, crestBow, hullDip } = this.stepBoatPhysics(
      boatAnchorX,
      boatBaseY,
      boatScale,
      boatDepth,
      windGust,
      dt,
      t
    );
    const liveBoatX = boatAnchorX + this.boatSurge;

    // Physical bow-impact spray & wind-blown salt mist
    const bowWorldX = liveBoatX + Math.cos(this.boatPitch) * 76 * boatScale;
    const bowWorldY = this.boatY + Math.sin(this.boatPitch) * 76 * boatScale;
    const entrySpeed = this.boatVy - waveVyBow;
    this.bowSprayTimer += dt;
    if ((entrySpeed > 4 || hullDip > 2.5 || crestBow > 0.65) && this.bowSprayTimer >= 0.045) {
      this.bowSprayTimer = 0;
      const count = entrySpeed > 18 ? 3 : entrySpeed > 9 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const isMist = i === 0 && Math.random() < 0.55;
        this.sprays.push({
          x: bowWorldX + (Math.random() - 0.5) * 6 * boatScale,
          y: bowWorldY + (Math.random() * 4 - 2) * boatScale,
          vx: (isMist ? -38 - Math.random() * 34 : -22 - Math.random() * 52) * boatScale,
          vy: (isMist ? -16 - Math.random() * 18 : -26 - Math.random() * 44 - Math.max(0, entrySpeed * 0.6)) * boatScale,
          life: 0,
          maxLife: isMist ? 0.9 + Math.random() * 0.6 : 0.45 + Math.random() * 0.45,
          size: isMist ? (4.5 + Math.random() * 5.5) * boatScale : (0.7 + Math.random() * 1.15) * boatScale,
          mist: isMist,
          alphaScale: isMist ? 0.24 : 0.9
        });
      }
    }

    // Soft turbulent Kelvin wake foam trail drifting steadily astern along water surface
    this.wakeSpawnTimer += dt;
    if (this.wakeSpawnTimer >= 0.055) {
      this.wakeSpawnTimer = 0;
      const sternX = liveBoatX - 74 * boatScale;
      const spreadSign = Math.random() > 0.5 ? 1 : -1;
      this.wakePatches.push({
        x: sternX + (Math.random() - 0.5) * 6 * boatScale,
        yOffset: spreadSign * (2 + Math.random() * 4) * boatScale,
        vx: -46 - Math.random() * 16,
        spreadRate: spreadSign * (7 + Math.random() * 5.5),
        radius: (4.5 + Math.random() * 4.5) * boatScale,
        life: 0,
        maxLife: 2.3 + Math.random() * 0.8,
        wobble: Math.random() * Math.PI * 2
      });
    }

    // Draw submerged hull shadow & soft rippling wake behind the vessel
    this.drawBoatWaterShadowAndWake(ctx, liveBoatX, boatBaseY, boatDepth, boatScale, lhHit, isNight, t, dt);

    // Clip boat strictly ABOVE the live Gerstner wave contour so water physically washes up the bow & covers the keel!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    const clipStart = Math.max(0, liveBoatX - 220 * boatScale);
    const clipEnd = Math.min(w, liveBoatX + 220 * boatScale);
    ctx.lineTo(w, this.sampleSurfaceY(w, boatBaseY, boatDepth, t, 1.05));
    for (let x = clipEnd; x >= clipStart; x -= 6) {
      ctx.lineTo(x, this.sampleSurfaceY(x, boatBaseY, boatDepth, t, 1.05));
    }
    ctx.lineTo(0, this.sampleSurfaceY(0, boatBaseY, boatDepth, t, 1.05));
    ctx.closePath();
    ctx.clip();

    this.drawClassicWoodenKetch(
      ctx,
      liveBoatX,
      this.boatY,
      this.boatPitch,
      this.boatHeel,
      boatScale,
      windGust,
      lhHit,
      isNight,
      isGoldenHour,
      t
    );
    ctx.restore();

    // Solid matching Gerstner wave plane at the boat's exact clip contour so submerged hull edges
    // physically tuck behind dark seawater with zero empty-space gap.
    const seamGrad = ctx.createLinearGradient(0, boatBaseY - 14, 0, h);
    if (isNight) {
      seamGrad.addColorStop(0, 'rgba(5, 16, 36, 0.96)');
      seamGrad.addColorStop(0.28, 'rgba(3, 10, 26, 0.98)');
      seamGrad.addColorStop(1, '#010308');
    } else if (isGoldenHour) {
      seamGrad.addColorStop(0, 'rgba(18, 44, 66, 0.92)');
      seamGrad.addColorStop(1, '#04111e');
    } else {
      seamGrad.addColorStop(0, 'rgba(5, 78, 120, 0.88)');
      seamGrad.addColorStop(1, '#043252');
    }
    ctx.fillStyle = seamGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 12; x += 10) {
      ctx.lineTo(x, this.sampleSurfaceY(x, boatBaseY, boatDepth, t, 1.05));
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Curling bow mustache whitewater & hull waterline foam hugging the live wave cutwater
    this.drawCutwaterFoamAndSpray(ctx, liveBoatX, boatBaseY, boatDepth, boatScale, lhHit, isNight, t, dt);

    // Foreground wave swells overlapping in front of the boat (layers 15..22)
    this.drawOceanBandLayers(ctx, w, h, horizonY, skySrcX, lhX, activeLeftProj, lhHit, isNight, isGoldenHour, t, 15, 22, 22);

    // Subtle drifting horizon sea-mist banks
    for (let i = 0; i < 4; i++) {
      const mx = ((i * 0.36 + t * (0.008 + i * 0.0022)) % 1.45 - 0.22) * w;
      const my = horizonY + 18 + i * 24;
      const rx = 210 + i * 40;
      const mGrad = ctx.createRadialGradient(mx, my, 12, mx, my, rx);
      mGrad.addColorStop(0, isNight ? 'rgba(148, 175, 214, 0.065)' : 'rgba(255, 255, 255, 0.14)');
      mGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = mGrad;
      ctx.fillRect(mx - rx, my - 38, rx * 2, 76);
    }

    // Subtle cinema-grade atmospheric grain to remove digital gradient banding
    if (this.grainPattern) {
      ctx.fillStyle = this.grainPattern;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private drawDistantCoast(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    isNight: boolean,
    isGoldenHour: boolean
  ): void {
    // Far faint headland fading into haze
    ctx.fillStyle = isNight
      ? 'rgba(14, 29, 58, 0.52)'
      : isGoldenHour
        ? 'rgba(140, 74, 62, 0.24)'
        : 'rgba(56, 120, 156, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 1);
    ctx.lineTo(w * 0.08, horizonY - 14);
    ctx.lineTo(w * 0.18, horizonY - 22);
    ctx.lineTo(w * 0.31, horizonY - 8);
    ctx.lineTo(w * 0.45, horizonY - 16);
    ctx.lineTo(w * 0.58, horizonY - 5);
    ctx.lineTo(w * 0.72, horizonY - 12);
    ctx.lineTo(w, horizonY + 1);
    ctx.closePath();
    ctx.fill();
  }

  private drawNightSky(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    moonX: number,
    moonY: number,
    dt: number,
    frameScale: number,
    t: number
  ): void {
    const nebula = ctx.createRadialGradient(w * 0.46, h * 0.2, 20, w * 0.46, h * 0.2, w * 0.48);
    nebula.addColorStop(0, 'rgba(37, 86, 178, 0.1)');
    nebula.addColorStop(0.55, 'rgba(30, 58, 120, 0.04)');
    nebula.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, w, horizonY);

    // Interactive Hero-Dot star physics (C² cursor ripple + Gaussian click blast)
    const follow = 1 - Math.exp(-10 * dt);
    this.pointer.smoothX += (this.pointer.x - this.pointer.smoothX) * follow;
    this.pointer.smoothY += (this.pointer.y - this.pointer.smoothY) * follow;
    const targetStrength = this.pointer.active && this.pointer.y <= horizonY + 40 ? 1 : 0;
    this.pointer.strength += (targetStrength - this.pointer.strength) * (1 - Math.exp(-7 * dt));

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].radius += this.shockwaves[i].speed * frameScale;
      if (this.shockwaves[i].radius >= this.shockwaves[i].maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    const influenceRadius = 220;
    const springStiffness = 0.072;
    const damping = Math.pow(0.86, frameScale);

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      if (s.homeY > horizonY - 4) continue;

      const horizonFade = Math.min(1, (horizonY - s.homeY) / 95);
      const floatX = Math.cos(this.ticks * s.driftSpeed + s.phase) * s.driftRadius;
      const floatY = Math.sin(this.ticks * s.driftSpeed * 1.15 + s.phase) * s.driftRadius;

      let targetX = s.homeX + floatX;
      let targetY = s.homeY + floatY;
      const twinkle = 0.68 + 0.32 * Math.sin(t * s.twinkleSpeed + s.phase);
      let alpha = s.baseAlpha * twinkle;
      let scale = 1.0;

      if (this.pointer.strength > 0.01) {
        const dx = targetX - this.pointer.smoothX;
        const dy = targetY - this.pointer.smoothY;
        const dist = Math.hypot(dx, dy);
        if (dist < influenceRadius && dist > 0.001) {
          const norm = 1 - dist / influenceRadius;
          const falloff = norm * norm * norm * (norm * (norm * 6 - 15) + 10) * this.pointer.strength;
          const waveAngle = dist * 0.044 - this.ticks * 0.07;
          const push = falloff * 30 + Math.sin(waveAngle) * 9 * falloff;
          targetX += (dx / dist) * push;
          targetY += (dy / dist) * push;
          alpha = Math.min(0.98, alpha + falloff * 0.55);
          scale += falloff * 0.58;
        }
      }

      for (let k = 0; k < this.shockwaves.length; k++) {
        const wave = this.shockwaves[k];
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
          alpha = Math.min(1, alpha + gaussian * 0.5 * progressFade);
          scale += gaussian * 0.45 * progressFade;
        }
      }

      s.vx = (s.vx + (targetX - s.x) * springStiffness * frameScale) * damping;
      s.vy = (s.vy + (targetY - s.y) * springStiffness * frameScale) * damping;
      s.x += s.vx * frameScale;
      s.y += s.vy * frameScale;

      const { r, g, b } = s.color;
      const finalAlpha = Math.min(1, alpha * horizonFade);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${finalAlpha.toFixed(3)})`;
      ctx.fill();

      if (s.crossGlint && twinkle > 0.78) {
        ctx.strokeStyle = `rgba(224, 242, 254, ${(finalAlpha * 0.45).toFixed(2)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(s.x - 5.2, s.y);
        ctx.lineTo(s.x + 5.2, s.y);
        ctx.moveTo(s.x, s.y - 5.2);
        ctx.lineTo(s.x, s.y + 5.2);
        ctx.stroke();
      }
    }

    // Subtle shooting stars
    this.nextMeteorIn -= dt;
    if (this.nextMeteorIn <= 0) {
      this.nextMeteorIn = 4.6 + Math.random() * 5.2;
      this.meteors.push({
        x: w * (0.24 + Math.random() * 0.55),
        y: h * (0.05 + Math.random() * 0.18),
        vx: -460 - Math.random() * 180,
        vy: 155 + Math.random() * 90,
        len: 82 + Math.random() * 48,
        alpha: 0.9
      });
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.alpha -= dt * 1.15;
      if (m.alpha <= 0.02) {
        this.meteors.splice(i, 1);
        continue;
      }
      const mag = Math.hypot(m.vx, m.vy);
      const tx = m.x - (m.vx / mag) * m.len;
      const ty = m.y - (m.vy / mag) * m.len;
      const mGrad = ctx.createLinearGradient(m.x, m.y, tx, ty);
      mGrad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha.toFixed(2)})`);
      mGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.strokeStyle = mGrad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // Luminous full moon with soft diffraction corona & crater shading
    const corona = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, 140);
    corona.addColorStop(0, 'rgba(226, 236, 252, 0.42)');
    corona.addColorStop(0.28, 'rgba(162, 194, 240, 0.15)');
    corona.addColorStop(0.62, 'rgba(84, 128, 198, 0.045)');
    corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 140, 0, Math.PI * 2);
    ctx.fill();

    const moonDisk = ctx.createRadialGradient(moonX - 6, moonY - 5, 2, moonX, moonY, 22);
    moonDisk.addColorStop(0, '#fffef7');
    moonDisk.addColorStop(0.82, '#e8eef7');
    moonDisk.addColorStop(1, '#bcc8da');
    ctx.fillStyle = moonDisk;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(125, 142, 168, 0.28)';
    ctx.beginPath();
    ctx.arc(moonX - 6.5, moonY - 4.5, 5.2, 0, Math.PI * 2);
    ctx.arc(moonX + 6.5, moonY + 3.5, 6.8, 0, Math.PI * 2);
    ctx.arc(moonX - 1.5, moonY + 9, 3.3, 0, Math.PI * 2);
    ctx.fill();

    // Layered drifting moonlit stratus/cumulus cloud banks with soft silver linings
    this.drawSoftClouds(ctx, w, h, horizonY, moonX, moonY, true, false, t);
  }

  private drawDaySky(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    sunX: number,
    sunY: number,
    isGoldenHour: boolean,
    t: number
  ): void {
    const sunHalo = ctx.createRadialGradient(sunX, sunY, 14, sunX, sunY, 185);
    sunHalo.addColorStop(0, isGoldenHour ? 'rgba(255, 240, 210, 0.96)' : 'rgba(255, 252, 224, 0.96)');
    sunHalo.addColorStop(0.26, isGoldenHour ? 'rgba(251, 146, 60, 0.44)' : 'rgba(253, 224, 71, 0.36)');
    sunHalo.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 185, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isGoldenHour ? '#ffedd5' : '#fefbe8';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();

    this.drawSoftClouds(ctx, w, h, horizonY, sunX, sunY, false, isGoldenHour, t);

    // Depth-scaled gliding seabirds
    for (const bird of this.birds) {
      const bx = ((bird.nx + t * bird.speed) % 1.24 - 0.12) * w;
      const by = bird.ny * h + Math.sin(t * 1.9 + bird.wingPhase) * 7 * bird.depth;
      const glide = Math.sin(t * 4.4 + bird.wingPhase);
      const flap = glide > 0.3 ? Math.sin(t * 6.8 + bird.wingPhase) * 4.2 * bird.scale : 0.8 * bird.scale;
      const span = 8.5 * bird.scale;
      ctx.strokeStyle = isGoldenHour
        ? `rgba(67, 20, 7, ${(0.28 + bird.depth * 0.34).toFixed(2)})`
        : `rgba(15, 23, 42, ${(0.22 + bird.depth * 0.32).toFixed(2)})`;
      ctx.lineWidth = 1.0 + bird.depth * 0.6;
      ctx.beginPath();
      ctx.moveTo(bx - span, by - flap);
      ctx.quadraticCurveTo(bx - span * 0.36, by - 4.4 * bird.scale, bx, by);
      ctx.quadraticCurveTo(bx + span * 0.36, by - 4.4 * bird.scale, bx + span, by - flap);
      ctx.stroke();
    }
  }

  private drawSoftClouds(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    lightX: number,
    lightY: number,
    isNight: boolean,
    isGoldenHour: boolean,
    t: number
  ): void {
    for (const c of this.clouds) {
      const cx = ((c.nx + t * c.speed) % 1.38 - 0.19) * w;
      const cy = Math.min(horizonY - 30, c.ny * h);
      const cw = c.wRatio * w;
      const ch = c.hRatio * h;
      const distLight = Math.hypot(cx - lightX, cy - lightY);
      const rim = Math.max(0, 1 - distLight / (w * 0.55));

      for (let p = 0; p < 5; p++) {
        const px = cx + (p - 2) * (cw * 0.22);
        const py = cy + Math.sin(p * 1.9 + c.seed) * ch * 0.24;
        const rx = cw * (0.28 + this.hash(p + c.seed) * 0.16);
        const ry = ch * (0.48 + this.hash(p * 3.1 + c.seed) * 0.3);

        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, ry / Math.max(1, rx));
        const grad = ctx.createRadialGradient(0, -rx * 0.2, rx * 0.08, 0, 0, rx);
        if (isNight) {
          const lit = (0.055 + rim * 0.11) * c.density;
          grad.addColorStop(0, `rgba(110, 148, 206, ${lit.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(16, 31, 62, ${(0.22 * c.density).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(6, 14, 34, 0)');
        } else if (isGoldenHour) {
          grad.addColorStop(0, `rgba(255, 224, 178, ${(0.55 * c.density).toFixed(3)})`);
          grad.addColorStop(0.6, `rgba(194, 108, 86, ${(0.26 * c.density).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(120, 62, 62, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${(0.68 * c.density).toFixed(3)})`);
          grad.addColorStop(0.65, `rgba(203, 219, 235, ${(0.28 * c.density).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(180, 206, 228, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private drawOceanBaseAndHorizon(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    skySrcX: number,
    lhX: number,
    beamProjX: number,
    beamDepthZ: number,
    isNight: boolean,
    isGoldenHour: boolean,
    t: number
  ): void {
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    if (isNight) {
      seaGrad.addColorStop(0, '#0c2142');
      seaGrad.addColorStop(0.24, '#06142c');
      seaGrad.addColorStop(0.65, '#030b1b');
      seaGrad.addColorStop(1, '#010308');
    } else if (isGoldenHour) {
      seaGrad.addColorStop(0, '#4f6278');
      seaGrad.addColorStop(0.25, '#1b3e5c');
      seaGrad.addColorStop(0.65, '#0a2238');
      seaGrad.addColorStop(1, '#04111e');
    } else {
      seaGrad.addColorStop(0, '#0e85be');
      seaGrad.addColorStop(0.32, '#066094');
      seaGrad.addColorStop(1, '#043252');
    }
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Subtle specular reflection wash beneath moon/sun
    const waterGlow = ctx.createRadialGradient(skySrcX, horizonY + 12, 10, skySrcX, horizonY + 80, w * 0.35);
    if (isNight) {
      waterGlow.addColorStop(0, 'rgba(186, 214, 250, 0.16)');
      waterGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else if (isGoldenHour) {
      waterGlow.addColorStop(0, 'rgba(255, 200, 130, 0.34)');
      waterGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      waterGlow.addColorStop(0, 'rgba(255, 252, 224, 0.32)');
      waterGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = waterGlow;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Broken wave-slope glitter path under Moon/Sun (organic flickering flecks, never solid horizontal bars!)
    const seaSpan = h - horizonY;
    for (let i = 0; i < this.glitters.length; i++) {
      const g = this.glitters[i];
      const y = horizonY + 4 + Math.pow(g.row, 1.95) * (seaSpan - 12);
      const gx = skySrcX + g.u * (w * 0.16) + Math.sin(t * 0.9 + g.phase) * 8;
      const shimmer = Math.pow(0.5 + 0.5 * Math.sin(t * g.flickerSpeed + g.phase), 3.4);
      if (shimmer < 0.25) continue;
      const alpha = (isNight ? 0.42 : 0.55) * shimmer * (0.35 + g.row * 0.65);
      const gw = (3 + g.row * 16) * g.size;
      const gh = 0.8 + g.row * 1.4;
      ctx.fillStyle = isNight
        ? `rgba(220, 234, 255, ${alpha.toFixed(3)})`
        : isGoldenHour
          ? `rgba(255, 224, 168, ${alpha.toFixed(3)})`
          : `rgba(255, 253, 232, ${alpha.toFixed(3)})`;
      ctx.fillRect(gx - gw * 0.5, y, gw, gh);
    }

    // Sweeping lighthouse golden reflection flecks on water surface
    if (isNight && beamProjX < -0.15 && beamDepthZ > -0.5) {
      const intensity = Math.max(0, -beamProjX - 0.15) * (1 - Math.abs(beamDepthZ) * 0.6);
      for (let i = 0; i < 36; i++) {
        const d = this.hash(i * 17.3 + 2.2);
        const y = horizonY + 18 + Math.pow(d, 1.4) * (seaSpan * 0.65);
        const spreadX = lhX - 50 - d * w * 0.48 + Math.sin(t * 2.8 + i * 0.9) * 14;
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(t * 4.1 + i * 1.7), 2.5);
        const alpha = 0.28 * intensity * flicker * (1 - d * 0.45);
        if (alpha < 0.03) continue;
        ctx.fillStyle = `rgba(254, 238, 170, ${alpha.toFixed(3)})`;
        ctx.fillRect(spreadX, y, 12 + d * 26, 1.2 + d * 1.2);
      }
    }
  }

  /**
   * Renders perspective-foreshortened ocean strata (layers startLayer..endLayer of totalLayers).
   * Back faces facing the sky/moon pick up subtle slate-blue sheen; steep crests break softly into lacy foam.
   */
  private drawOceanBandLayers(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    skySrcX: number,
    lhX: number,
    beamProjX: number,
    lhHit: number,
    isNight: boolean,
    isGoldenHour: boolean,
    t: number,
    startLayer: number,
    endLayer: number,
    totalLayers: number
  ): void {
    const seaSpan = h - horizonY;
    const stepX = Math.max(10, Math.round(w / 96));

    for (let layer = startLayer; layer < endLayer; layer++) {
      const u = (layer + 1) / totalLayers;
      const depth = Math.pow(u, 2.05);
      const baseY = horizonY + depth * seaSpan;
      const ampScale = 0.2 + depth * 1.05;

      // Subtle atmospheric depth gradient blending distant crests into horizon mist
      let r: number;
      let g: number;
      let b: number;
      if (isNight) {
        r = Math.round(14 - depth * 12);
        g = Math.round(35 - depth * 29);
        b = Math.round(68 - depth * 52);
      } else if (isGoldenHour) {
        r = Math.round(48 - depth * 42);
        g = Math.round(64 - depth * 44);
        b = Math.round(86 - depth * 58);
      } else {
        r = Math.round(16 - depth * 12);
        g = Math.round(126 - depth * 72);
        b = Math.round(178 - depth * 88);
      }
      ctx.fillStyle = `rgba(${r},${g},${b},${(0.45 + depth * 0.5).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + stepX; x += stepX) {
        const y = baseY + this.evalGerstner(x + layer * 37, t, depth, ampScale).y;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Draw broken specular crest sheen & intermittent whitecap foam ONLY on steep wave peaks!
      if (depth > 0.08) {
        ctx.lineCap = 'round';
        for (let x = 0; x < w; x += stepX * 2) {
          const sample = this.evalGerstner(x + layer * 37, t, depth, ampScale);
          if (sample.crest < 0.56) continue;
          const next = this.evalGerstner(x + stepX * 2 + layer * 37, t, depth, ampScale);
          const moonProx = Math.max(0, 1 - Math.abs(x - skySrcX) / (w * 0.42));
          const beamProx =
            isNight && beamProjX < -0.2 ? Math.max(0, 1 - Math.abs(x - (lhX - 180)) / (w * 0.45)) * lhHit : 0;
          const foamStrength = Math.min(1, (sample.crest - 0.56) / 0.36);

          if (beamProx > 0.14) {
            ctx.strokeStyle = `rgba(255, 238, 178, ${(foamStrength * beamProx * 0.24).toFixed(3)})`;
          } else if (isNight) {
            ctx.strokeStyle = `rgba(176, 208, 242, ${(foamStrength * (0.08 + moonProx * 0.22)).toFixed(3)})`;
          } else if (isGoldenHour) {
            ctx.strokeStyle = `rgba(255, 224, 178, ${(foamStrength * (0.14 + moonProx * 0.28)).toFixed(3)})`;
          } else {
            ctx.strokeStyle = `rgba(240, 250, 255, ${(foamStrength * (0.2 + moonProx * 0.28)).toFixed(3)})`;
          }
          ctx.lineWidth = 0.7 + depth * 1.45 * foamStrength;
          ctx.beginPath();
          ctx.moveTo(x, baseY + sample.y);
          ctx.lineTo(x + stepX * 2, baseY + next.y);
          ctx.stroke();
        }
      }
    }
  }

  /**
   * Soft Gaussian-feathered volumetric Fresnel light shaft — ZERO hard polygon edges!
   * Stacks multiple translucent wedges weighted by cos²(angleOffset) plus drifting illuminated sea-mist puffs.
   */
  private drawVolumetricFresnelBeam(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    len: number,
    projX: number,
    depthZ: number,
    strengthScale: number,
    t: number
  ): void {
    const dirX = projX >= 0 ? 1 : -1;
    const horizLen = Math.max(0.18, Math.abs(projX)) * len;
    const angle = Math.atan2(-0.08 * len, dirX * horizLen);
    // Perspective widening when beam rotates toward the viewer
    const halfSpread = 0.115 + Math.max(0, depthZ) * 0.14;
    const coreOpacity = (0.042 + Math.max(0, 1 - Math.abs(depthZ)) * 0.024) * strengthScale;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 14 overlapping nested slices produce smooth Gaussian lateral light falloff
    const slices = 14;
    for (let i = 0; i < slices; i++) {
      const f = i / (slices - 1);
      const spread = halfSpread * (0.18 + f * 0.92);
      const sliceAlpha = coreOpacity * Math.pow(Math.cos(f * Math.PI * 0.48), 1.7);
      const endX = ox + Math.cos(angle) * horizLen;
      const endY = oy + Math.sin(angle) * horizLen;

      const grad = ctx.createLinearGradient(ox, oy, endX, endY);
      grad.addColorStop(0, `rgba(255, 245, 200, ${(sliceAlpha * 2.2).toFixed(4)})`);
      grad.addColorStop(0.28, `rgba(254, 232, 160, ${(sliceAlpha * 1.15).toFixed(4)})`);
      grad.addColorStop(0.7, `rgba(248, 224, 150, ${(sliceAlpha * 0.34).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(248, 224, 150, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(angle - spread) * horizLen, oy + Math.sin(angle - spread) * horizLen);
      ctx.lineTo(ox + Math.cos(angle + spread) * horizLen, oy + Math.sin(angle + spread) * horizLen);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting humid sea-mist motes visibly illuminated along the light cone
    for (let m = 0; m < 8; m++) {
      const d = ((m * 0.14 + t * 0.015) % 0.85) + 0.08;
      const mx = ox + Math.cos(angle) * (horizLen * d);
      const my = oy + Math.sin(angle) * (horizLen * d) + Math.sin(t * 0.7 + m * 2.1) * (18 * d);
      const mr = 24 + d * 88;
      const puff = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
      puff.addColorStop(0, `rgba(255, 242, 194, ${(0.048 * (1 - d) * strengthScale).toFixed(4)})`);
      puff.addColorStop(1, 'rgba(255, 242, 194, 0)');
      ctx.fillStyle = puff;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawFresnelLensBloom(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    beamDepthZ: number,
    t: number
  ): void {
    const faceFactor = Math.max(0, (beamDepthZ - 0.15) / 0.85);
    const pulse = 0.94 + 0.06 * Math.sin(t * 3.1);
    const r = (56 + faceFactor * 68) * pulse;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(ox, oy, 2, ox, oy, r);
    glow.addColorStop(0, 'rgba(255, 253, 232, 0.92)');
    glow.addColorStop(0.22, 'rgba(254, 232, 152, 0.45)');
    glow.addColorStop(0.55, 'rgba(246, 200, 102, 0.14)');
    glow.addColorStop(1, 'rgba(246, 200, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft horizontal anamorphic star-glint as the Fresnel lens sweeps toward the viewer
    if (faceFactor > 0.08) {
      const streakW = 90 + faceFactor * 165;
      const streak = ctx.createLinearGradient(ox - streakW, oy, ox + streakW, oy);
      streak.addColorStop(0, 'rgba(255, 248, 210, 0)');
      streak.addColorStop(0.5, `rgba(255, 252, 224, ${(faceFactor * 0.48).toFixed(3)})`);
      streak.addColorStop(1, 'rgba(255, 248, 210, 0)');
      ctx.fillStyle = streak;
      ctx.fillRect(ox - streakW, oy - 2.2, streakW * 2, 4.4);
    }
    ctx.restore();
  }

  private updateAndDrawChimneySmoke(
    ctx: CanvasRenderingContext2D,
    chimneyX: number,
    chimneyY: number,
    dt: number,
    isNight: boolean
  ): void {
    this.smokeSpawnTimer += dt;
    if (this.smokeSpawnTimer >= 0.36) {
      this.smokeSpawnTimer = 0;
      this.smokePuffs.push({
        x: chimneyX + (Math.random() - 0.5) * 2.5,
        y: chimneyY,
        vx: -18 - Math.random() * 10,
        vy: -13 - Math.random() * 7,
        radius: 3.2 + Math.random() * 2,
        life: 0,
        maxLife: 3.8,
        seed: Math.random() * 6.28
      });
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      p.x += (p.vx - Math.sin(this.timeSec * 1.4 + p.seed) * 4) * dt;
      p.y += p.vy * (1 - ratio * 0.45) * dt;
      p.radius += 5.4 * dt;
      const alpha = Math.sin(ratio * Math.PI) * (isNight ? 0.14 : 0.24) * (1 - ratio * 0.4);
      const sg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
      sg.addColorStop(0, isNight ? `rgba(170, 188, 212, ${alpha.toFixed(3)})` : `rgba(241, 245, 249, ${alpha.toFixed(3)})`);
      sg.addColorStop(1, 'rgba(200, 210, 224, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Continental jagged basalt/granite coastal cliff anchoring seamlessly into the right edge,
   * crowned by weathered keeper's cottage & Smeaton-curved masonry lighthouse tower.
   */
  private drawHeadlandAndLighthouse(
    ctx: CanvasRenderingContext2D,
    w: number,
    lhX: number,
    cliffTopY: number,
    baseY: number,
    towerH: number,
    lanternY: number,
    beamDepthZ: number,
    skySrcX: number,
    isNight: boolean,
    isGoldenHour: boolean,
    t: number,
    dt: number
  ): void {
    const cliffLeft = Math.min(lhX - 155, w * 0.67);
    const cliffRight = w + 32;
    const moonSide = skySrcX < lhX ? -1 : 1;

    // Far dark rocky sea-stack emerging out of surf off the headland toe
    ctx.fillStyle = isNight ? '#060c18' : isGoldenHour ? '#292524' : '#334155';
    ctx.beginPath();
    ctx.moveTo(cliffLeft - 52, baseY + 18);
    ctx.lineTo(cliffLeft - 42, baseY - 12);
    ctx.lineTo(cliffLeft - 30, baseY - 22);
    ctx.lineTo(cliffLeft - 19, baseY - 6);
    ctx.lineTo(cliffLeft - 8, baseY + 18);
    ctx.closePath();
    ctx.fill();

    // Primary massive craggy headland extending smoothly past the right viewport border
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cliffLeft - 10, baseY + 24);
    ctx.lineTo(cliffLeft + 18, baseY - 4);
    ctx.lineTo(cliffLeft + 46, cliffTopY + 18);
    ctx.lineTo(lhX - 82, cliffTopY + 4);
    ctx.lineTo(lhX - 46, cliffTopY - 4);
    ctx.lineTo(lhX + 62, cliffTopY - 2);
    ctx.lineTo(lhX + 135, cliffTopY + 12);
    ctx.lineTo(cliffRight, cliffTopY + 38);
    ctx.lineTo(cliffRight, baseY + 24);
    ctx.closePath();

    const rockGrad = ctx.createLinearGradient(cliffLeft, cliffTopY - 10, lhX + 95, baseY + 24);
    if (isNight) {
      rockGrad.addColorStop(0, '#1e293b');
      rockGrad.addColorStop(0.32, '#0f172a');
      rockGrad.addColorStop(1, '#040812');
    } else if (isGoldenHour) {
      rockGrad.addColorStop(0, '#786256');
      rockGrad.addColorStop(0.45, '#423632');
      rockGrad.addColorStop(1, '#1c1818');
    } else {
      rockGrad.addColorStop(0, '#64748b');
      rockGrad.addColorStop(0.5, '#334155');
      rockGrad.addColorStop(1, '#1e293b');
    }
    ctx.fillStyle = rockGrad;
    ctx.fill();
    ctx.clip();

    if (this.rockPattern) {
      ctx.fillStyle = this.rockPattern;
      ctx.fillRect(cliffLeft - 10, cliffTopY - 12, cliffRight - cliffLeft + 20, baseY - cliffTopY + 40);
    }

    // Craggy fractured basalt cliff facets & moonlight left-rim highlights
    ctx.fillStyle = isNight ? 'rgba(148, 178, 224, 0.14)' : 'rgba(255, 240, 210, 0.16)';
    ctx.beginPath();
    ctx.moveTo(cliffLeft + 18, baseY - 4);
    ctx.lineTo(cliffLeft + 46, cliffTopY + 18);
    ctx.lineTo(lhX - 82, cliffTopY + 4);
    ctx.lineTo(lhX - 64, baseY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isNight ? 'rgba(2, 6, 14, 0.55)' : 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cliffLeft + 34, cliffTopY + 26);
    ctx.lineTo(lhX - 24, cliffTopY + 14);
    ctx.lineTo(lhX + 55, cliffTopY + 28);
    ctx.moveTo(cliffLeft + 22, baseY - 6);
    ctx.lineTo(lhX - 58, cliffTopY + 34);
    ctx.lineTo(lhX + 120, baseY - 2);
    ctx.stroke();

    // Wet dark tidal rock shelf near waterline
    ctx.fillStyle = isNight ? 'rgba(2, 5, 12, 0.72)' : 'rgba(12, 20, 34, 0.48)';
    ctx.fillRect(cliffLeft - 15, baseY + 2, cliffRight - cliffLeft + 30, 26);
    ctx.restore();

    // Wind-bent dark coastal heather/grass crown hugging rock ridge
    ctx.fillStyle = isNight ? '#061a16' : isGoldenHour ? '#3a4220' : '#1f5130';
    ctx.beginPath();
    ctx.moveTo(lhX - 86, cliffTopY + 6);
    ctx.quadraticCurveTo(lhX - 24, cliffTopY - 9, lhX + 74, cliffTopY + 1);
    ctx.quadraticCurveTo(lhX + 120, cliffTopY + 8, lhX + 145, cliffTopY + 18);
    ctx.lineTo(lhX + 115, cliffTopY + 16);
    ctx.lineTo(lhX - 74, cliffTopY + 12);
    ctx.closePath();
    ctx.fill();

    // Low drystone boundary wall running beside keeper's house
    ctx.strokeStyle = isNight ? '#334155' : '#64748b';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(lhX + 24, cliffTopY - 1);
    ctx.lineTo(lhX + 96, cliffTopY + 2);
    ctx.stroke();

    // Keeper's weathered stone cottage + mullioned warm glowing panes + cozy ground bounce
    const cx = lhX + 52;
    const cy = cliffTopY - 1;
    if (isNight) {
      const cottageBounce = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy - 2, 42);
      cottageBounce.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
      cottageBounce.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = cottageBounce;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isNight ? '#1e2636' : isGoldenHour ? '#cbd5e1' : '#e2e8f0';
    ctx.fillRect(cx - 17, cy - 17, 34, 17);
    ctx.fillStyle = isNight ? '#161c28' : '#64748b';
    ctx.fillRect(cx + 4, cy - 28, 5, 11); // chimney
    ctx.fillStyle = isNight ? '#0f172a' : '#334155'; // dark slate roof
    ctx.beginPath();
    ctx.moveTo(cx - 21, cy - 17);
    ctx.lineTo(cx, cy - 29);
    ctx.lineTo(cx + 21, cy - 17);
    ctx.closePath();
    ctx.fill();
    for (const wx of [cx - 9, cx + 4]) {
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(wx, cy - 12, 6, 6);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(wx + 3, cy - 12);
      ctx.lineTo(wx + 3, cy - 6);
      ctx.moveTo(wx, cy - 9);
      ctx.lineTo(wx + 6, cy - 9);
      ctx.stroke();
    }

    // Smeaton/Eddystone exponential-curved masonry lighthouse tower
    const towerBaseY = cliffTopY;
    const towerTopY = cliffTopY - towerH + 34;
    const steps = 18;
    const drawTowerSilhouette = () => {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const py = towerBaseY - f * (towerBaseY - towerTopY);
        const rad = 12.8 + Math.pow(1 - f, 1.85) * 14.2;
        if (i === 0) ctx.moveTo(lhX - rad, py);
        else ctx.lineTo(lhX - rad, py);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps;
        const py = towerBaseY - f * (towerBaseY - towerTopY);
        const rad = 12.8 + Math.pow(1 - f, 1.85) * 14.2;
        ctx.lineTo(lhX + rad, py);
      }
      ctx.closePath();
    };

    ctx.save();
    drawTowerSilhouette();
    ctx.clip();

    // Alternating weathered daymark bands with cylindrical ambient occlusion & moonlight rim
    const bands = 5;
    for (let b = 0; b < bands; b++) {
      const y0 = towerBaseY - (b / bands) * (towerBaseY - towerTopY);
      const y1 = towerBaseY - ((b + 1) / bands) * (towerBaseY - towerTopY);
      const isRed = b % 2 === 1;
      const rad = 28;
      const cylGrad = ctx.createLinearGradient(lhX - rad, y0, lhX + rad, y0);
      if (isRed) {
        if (moonSide < 0) {
          cylGrad.addColorStop(0, isNight ? '#582026' : '#c23a36');
          cylGrad.addColorStop(0.28, isNight ? '#7a252a' : '#dc443c');
          cylGrad.addColorStop(0.68, isNight ? '#351015' : '#8e2422');
          cylGrad.addColorStop(1, isNight ? '#1b070b' : '#581515');
        } else {
          cylGrad.addColorStop(0, isNight ? '#1f080d' : '#7f1d1d');
          cylGrad.addColorStop(0.7, isNight ? '#7a252a' : '#dc443c');
          cylGrad.addColorStop(1, isNight ? '#582026' : '#b93232');
        }
      } else {
        cylGrad.addColorStop(0, isNight ? '#90a4be' : '#f1f5f9');
        cylGrad.addColorStop(0.28, isNight ? '#bac9dc' : '#ffffff');
        cylGrad.addColorStop(0.68, isNight ? '#44546b' : '#cbd5e1');
        cylGrad.addColorStop(1, isNight ? '#1e2736' : '#94a3b8');
      }
      ctx.fillStyle = cylGrad;
      ctx.fillRect(lhX - 30, y1 - 1, 60, y0 - y1 + 2);
    }

    // Fine masonry texture overlay & subtle mortar courses
    if (this.rockPattern) {
      ctx.fillStyle = this.rockPattern;
      ctx.fillRect(lhX - 30, towerTopY, 60, towerBaseY - towerTopY);
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 0.7;
    for (let my = towerBaseY - 12; my > towerTopY; my -= 12) {
      ctx.beginPath();
      ctx.moveTo(lhX - 30, my);
      ctx.lineTo(lhX + 30, my);
      ctx.stroke();
    }

    // Soft cast shadow immediately below the gallery deck overhang
    const capShadow = ctx.createLinearGradient(0, towerTopY, 0, towerTopY + 18);
    capShadow.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    capShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = capShadow;
    ctx.fillRect(lhX - 24, towerTopY, 48, 18);
    ctx.restore();

    // Stepped stone foundation plinth anchoring the lighthouse solidly into the cliff rock
    ctx.fillStyle = isNight ? '#1c2635' : '#475569';
    ctx.beginPath();
    ctx.moveTo(lhX - 33, towerBaseY + 4);
    ctx.lineTo(lhX - 29, towerBaseY - 7);
    ctx.lineTo(lhX + 29, towerBaseY - 7);
    ctx.lineTo(lhX + 33, towerBaseY + 4);
    ctx.closePath();
    ctx.fill();

    // Recessed arched timber doorway with subtle warm lantern stoop
    ctx.fillStyle = '#1f120b';
    ctx.beginPath();
    ctx.arc(lhX - 2, towerBaseY - 12, 5.2, Math.PI, 0);
    ctx.lineTo(lhX + 3.2, towerBaseY);
    ctx.lineTo(lhX - 7.2, towerBaseY);
    ctx.closePath();
    ctx.fill();
    if (isNight) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.fillRect(lhX - 5, towerBaseY - 9, 2.2, 3.2);
    }

    // Deep-set stairway slit windows
    for (const wy of [towerBaseY - 56, towerBaseY - 104, towerBaseY - 148]) {
      if (wy < towerTopY + 18) continue;
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(lhX - 2.6, wy, 5.2, 9);
      if (isNight) {
        ctx.fillStyle = 'rgba(254, 220, 120, 0.8)';
        ctx.fillRect(lhX - 1.6, wy + 1.5, 3.2, 6);
      }
    }

    // Stone corbel cornice, gallery deck & iron balustrade
    ctx.fillStyle = isNight ? '#3b4a5e' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(lhX - 14, towerTopY + 6);
    ctx.lineTo(lhX - 21, towerTopY - 2);
    ctx.lineTo(lhX + 21, towerTopY - 2);
    ctx.lineTo(lhX + 14, towerTopY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0c1320';
    ctx.fillRect(lhX - 21, towerTopY - 5, 42, 4);
    ctx.strokeStyle = isNight ? '#475569' : '#334155';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(lhX - 21, towerTopY - 12, 42, 7);
    for (let bx = -14; bx <= 14; bx += 7) {
      ctx.beginPath();
      ctx.moveTo(lhX + bx, towerTopY - 12);
      ctx.lineTo(lhX + bx, towerTopY - 5);
      ctx.stroke();
    }

    // Curved glass lantern drum & diagonal diamond-pane brass astragals
    const drumTop = towerTopY - 35;
    const drumBot = towerTopY - 12;
    const glassGrad = ctx.createRadialGradient(lhX, lanternY, 2, lhX, lanternY, 18);
    if (isNight) {
      glassGrad.addColorStop(0, '#fffef2');
      glassGrad.addColorStop(0.55, '#fde68a');
      glassGrad.addColorStop(1, beamDepthZ > 0 ? '#f59e0b' : '#b45309');
    } else {
      glassGrad.addColorStop(0, '#e0f2fe');
      glassGrad.addColorStop(1, '#64748b');
    }
    ctx.fillStyle = glassGrad;
    ctx.fillRect(lhX - 11.5, drumTop, 23, drumBot - drumTop);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(lhX - 11.5, drumTop);
    ctx.lineTo(lhX + 11.5, drumBot);
    ctx.moveTo(lhX + 11.5, drumTop);
    ctx.lineTo(lhX - 11.5, drumBot);
    ctx.moveTo(lhX, drumTop);
    ctx.lineTo(lhX, drumBot);
    ctx.stroke();

    // Weathered dark bronze/verdigris domed cupola + ball ventilator + lightning rod
    const domeGrad = ctx.createLinearGradient(lhX - 14, drumTop, lhX + 14, drumTop);
    domeGrad.addColorStop(0, '#1f3a37');
    domeGrad.addColorStop(0.45, '#17232c');
    domeGrad.addColorStop(1, '#090e14');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(lhX, drumTop + 1, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(lhX, drumTop - 13, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(lhX, drumTop - 16);
    ctx.lineTo(lhX, drumTop - 27);
    ctx.stroke();

    // Explosive surf & receding lace foam beating against the rocky headland toe
    const surfSample = this.evalGerstner(cliffLeft, t, 0.42, 1.0);
    const surfIntensity = Math.max(0, surfSample.crest - 0.35) * 1.4;
    this.surfSpawnTimer += dt;
    if (surfIntensity > 0.35 && this.surfSpawnTimer >= 0.085) {
      this.surfSpawnTimer = 0;
      const sx = cliffLeft - 24 + Math.random() * 88;
      for (let i = 0; i < 2; i++) {
        this.sprays.push({
          x: sx,
          y: baseY + 6,
          vx: -18 - Math.random() * 24,
          vy: (-24 - Math.random() * 34) * (0.7 + surfIntensity * 0.5),
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          size: i === 0 ? 5.5 + Math.random() * 4.5 : 1.0 + Math.random() * 1.2,
          mist: i === 0,
          alphaScale: i === 0 ? 0.2 : 0.72
        });
      }
    }

    // Soft white breaking surf ribbon lapping along the rocks
    const surfGrad = ctx.createLinearGradient(0, baseY + 2, 0, baseY + 22);
    surfGrad.addColorStop(0, isNight ? 'rgba(200, 222, 248, 0.36)' : 'rgba(255, 255, 255, 0.64)');
    surfGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = surfGrad;
    ctx.beginPath();
    ctx.moveTo(cliffLeft - 56, baseY + 22);
    for (let sx = cliffLeft - 52; sx <= cliffRight; sx += 16) {
      const sy = baseY + 8 + Math.sin(t * 2.8 + sx * 0.06) * 3.5 - surfIntensity * 4.2;
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(cliffRight, baseY + 22);
    ctx.closePath();
    ctx.fill();
  }

  private drawBoatWaterShadowAndWake(
    ctx: CanvasRenderingContext2D,
    bx: number,
    boatBaseY: number,
    depth: number,
    scale: number,
    lhHit: number,
    isNight: boolean,
    t: number,
    dt: number
  ): void {
    // Deep displacement shadow & subtle warm reflection right underneath the hull
    const refY = this.sampleSurfaceY(bx, boatBaseY, depth, t, 1.05) + 4 * scale;
    const shadow = ctx.createRadialGradient(bx, refY + 4 * scale, 12 * scale, bx, refY + 4 * scale, 108 * scale);
    shadow.addColorStop(0, isNight ? 'rgba(1, 3, 10, 0.72)' : 'rgba(4, 20, 38, 0.44)');
    shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(bx, refY + 4 * scale, 108 * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm broken amber reflection streaks from cabin portholes & bow lantern
    for (let i = 0; i < 9; i++) {
      const rx = bx + (-28 + i * 16) * scale + Math.sin(t * 3.2 + i * 1.4) * 5;
      const ry = refY + (2 + (i % 4) * 4.5) * scale;
      const alpha = (isNight ? 0.24 + lhHit * 0.14 : 0.11) * (0.55 + 0.45 * Math.sin(t * 4.1 + i));
      ctx.fillStyle = `rgba(254, 224, 152, ${alpha.toFixed(3)})`;
      ctx.fillRect(rx - 7 * scale, ry, (10 + (i % 3) * 5) * scale, 1.8 * scale);
    }

    // Soft feathered turbulent Kelvin V-wake foam patches following real undulating surface height!
    for (let i = this.wakePatches.length - 1; i >= 0; i--) {
      const wp = this.wakePatches[i];
      wp.life += dt;
      if (wp.life >= wp.maxLife) {
        this.wakePatches.splice(i, 1);
        continue;
      }
      wp.x += wp.vx * dt;
      wp.yOffset += wp.spreadRate * dt;
      wp.radius += 11.5 * dt;

      const ratio = wp.life / wp.maxLife;
      const wy = this.sampleSurfaceY(wp.x, boatBaseY, depth, t, 1.05) + wp.yOffset;
      const alpha = Math.sin(Math.min(1, ratio * 3.2) * Math.PI * 0.5) * (1 - ratio) * (isNight ? 0.17 : 0.34);

      ctx.save();
      ctx.translate(wp.x, wy);
      ctx.scale(2.1, 0.34);
      const wg = ctx.createRadialGradient(0, 0, wp.radius * 0.12, 0, 0, wp.radius);
      wg.addColorStop(0, isNight ? `rgba(196, 218, 245, ${alpha.toFixed(3)})` : `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
      wg.addColorStop(1, 'rgba(180, 210, 240, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(0, 0, wp.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawCutwaterFoamAndSpray(
    ctx: CanvasRenderingContext2D,
    bx: number,
    boatBaseY: number,
    depth: number,
    scale: number,
    lhHit: number,
    isNight: boolean,
    t: number,
    dt: number
  ): void {
    // Thin white boiling bow mustache hugging the clipper stem entry into the live wave
    const entryX = bx + 72 * scale;
    const entryY = this.sampleSurfaceY(entryX, boatBaseY, depth, t, 1.05);
    const bowWash = ctx.createRadialGradient(entryX - 4 * scale, entryY + 1, 2, entryX - 8 * scale, entryY + 2, 26 * scale);
    bowWash.addColorStop(0, isNight ? `rgba(235, 245, 255, ${(0.55 + lhHit * 0.25).toFixed(2)})` : 'rgba(255, 255, 255, 0.84)');
    bowWash.addColorStop(0.42, isNight ? 'rgba(180, 212, 244, 0.24)' : 'rgba(255, 255, 255, 0.42)');
    bowWash.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bowWash;
    ctx.beginPath();
    ctx.ellipse(entryX - 8 * scale, entryY + 1, 26 * scale, 6.5 * scale, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Fine white waterline collar tracing directly along the submerged hull flank
    ctx.lineCap = 'round';
    ctx.strokeStyle = isNight ? `rgba(210, 228, 248, ${(0.34 + lhHit * 0.22).toFixed(2)})` : 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.65 * scale;
    ctx.beginPath();
    for (let lx = -72; lx <= 74; lx += 8) {
      const wx = bx + lx * scale;
      const wy = this.sampleSurfaceY(wx, boatBaseY, depth, t, 1.05);
      if (lx === -72) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Ballistic salt droplets + wind-carried fine sea mist
    for (let i = this.sprays.length - 1; i >= 0; i--) {
      const p = this.sprays[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.sprays.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.mist ? -6 : 92) * dt;
      if (p.mist) p.size += 8 * dt;

      const alpha = (1 - ratio) * p.alphaScale * (isNight ? 0.72 + lhHit * 0.28 : 0.9);
      if (p.mist) {
        const mg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.size);
        mg.addColorStop(0, isNight ? `rgba(210, 228, 248, ${alpha.toFixed(3)})` : `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
        mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isNight
          ? `rgba(${Math.round(215 + lhHit * 40)}, ${Math.round(230 + lhHit * 18)}, ${Math.round(252 - lhHit * 70)}, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawCatenaryLine(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    sag: number
  ): void {
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5 + sag;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }

  private drawClothPennant(
    ctx: CanvasRenderingContext2D,
    nodes: Float32Array,
    hoistX: number,
    hoistY: number,
    length: number,
    baseHeight: number,
    color: string
  ): void {
    const count = nodes.length;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(hoistX, hoistY - baseHeight * 0.5);
    for (let i = 1; i < count; i++) {
      const f = i / (count - 1);
      const x = hoistX - f * length;
      const y = hoistY + nodes[i] * length * 0.4 - baseHeight * 0.5 * (1 - f * 0.85);
      ctx.lineTo(x, y);
    }
    for (let i = count - 1; i >= 0; i--) {
      const f = i / (count - 1);
      const x = hoistX - f * length;
      const y = hoistY + nodes[i] * length * 0.4 + baseHeight * 0.5 * (1 - f * 0.85);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  private drawSailPanel(
    ctx: CanvasRenderingContext2D,
    pts: Array<[number, number]>,
    curves: Array<[number, number]>,
    seams: number,
    reefY: number | null,
    lhHit: number,
    isNight: boolean,
    isGoldenHour: boolean
  ): void {
    const minX = Math.min(...pts.map((p) => p[0]));
    const maxX = Math.max(...pts.map((p) => p[0]));
    const minY = Math.min(...pts.map((p) => p[1]));
    const maxY = Math.max(...pts.map((p) => p[1]));

    const grad = ctx.createLinearGradient(minX, minY, maxX, maxY);
    if (isNight) {
      // Deep moody canvas shading with luminous silver-moon / warm lighthouse sweep highlight
      const litR = Math.round(136 + lhHit * 116);
      const litG = Math.round(146 + lhHit * 88);
      const litB = Math.round(160 - lhHit * 6);
      const shdR = Math.round(38 + lhHit * 76);
      const shdG = Math.round(46 + lhHit * 58);
      const shdB = Math.round(62 + lhHit * 18);
      grad.addColorStop(0, `rgb(${litR},${litG},${litB})`);
      grad.addColorStop(0.45, `rgb(${Math.round((litR + shdR) * 0.54)},${Math.round((litG + shdG) * 0.52)},${Math.round((litB + shdB) * 0.48)})`);
      grad.addColorStop(1, `rgb(${shdR},${shdG},${shdB})`);
    } else if (isGoldenHour) {
      grad.addColorStop(0, '#fff2d6');
      grad.addColorStop(0.55, '#d4b18e');
      grad.addColorStop(1, '#7a5f4d');
    } else {
      grad.addColorStop(0, '#fdf9ef');
      grad.addColorStop(0.6, '#d9cdb6');
      grad.addColorStop(1, '#9d907a');
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.quadraticCurveTo(curves[i - 1][0], curves[i - 1][1], pts[i][0], pts[i][1]);
    }
    ctx.quadraticCurveTo(curves[curves.length - 1][0], curves[curves.length - 1][1], pts[0][0], pts[0][1]);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle canvas translucent edge rim-light facing the lighthouse/moon
    ctx.strokeStyle = isNight
      ? `rgba(${Math.round(190 + lhHit * 65)}, ${Math.round(206 + lhHit * 36)}, ${Math.round(228 - lhHit * 68)}, ${(0.22 + lhHit * 0.34).toFixed(2)})`
      : 'rgba(255, 250, 236, 0.42)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.clip();
    // Stitched cloth panel seams following slight wind belly
    ctx.strokeStyle = isNight ? 'rgba(20, 24, 34, 0.24)' : 'rgba(110, 88, 62, 0.22)';
    ctx.lineWidth = 0.65;
    for (let s = 1; s < seams; s++) {
      const fx = minX + ((maxX - minX) * s) / seams;
      ctx.beginPath();
      ctx.moveTo(fx, minY - 4);
      ctx.quadraticCurveTo(fx - 4, (minY + maxY) * 0.5, fx + 2, maxY + 4);
      ctx.stroke();
    }

    // Tied horizontal reefing points across lower canvas belly
    if (reefY !== null) {
      ctx.strokeStyle = isNight ? 'rgba(24, 20, 18, 0.36)' : 'rgba(92, 68, 44, 0.34)';
      ctx.lineWidth = 0.85;
      for (let rx = minX + 10; rx < maxX - 8; rx += 9) {
        ctx.beginPath();
        ctx.moveTo(rx, reefY);
        ctx.lineTo(rx - 0.8, reefY + 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * Graceful classic wooden gaff-rigged ketch with real naval proportions:
   * - Long fine entry clipper bow & overhanging counter stern (waterline at y = 0!)
   * - Raked spruce mainmast (5.5° aft) with gaff topsail & raked shorter mizzen mast (6.5° aft)
   * - Deep moody walnut/mahogany wood strakes with wood-grain texture, treenails, carved trailboard
   * - Teak deckhouse, glowing mullioned skylight, brass portholes, spoked helm & helmsman silhouette
   * - Real catenary rigging & gimbaled brass bow lantern casting warm organic oil-lamp mist spill
   */
  private drawClassicWoodenKetch(
    ctx: CanvasRenderingContext2D,
    bx: number,
    by: number,
    pitch: number,
    heel: number,
    scale: number,
    windGust: number,
    lhHit: number,
    isNight: boolean,
    isGoldenHour: boolean,
    t: number
  ): void {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(pitch);
    // Subtle heel vertical foreshortening for authentic 3D feel under gusts
    ctx.scale(scale, scale * (1 - heel * 0.22));

    const billow = (5.5 + windGust * 6.5) + Math.sin(t * 2.5) * 1.6;
    const ropeAlpha = isNight ? 0.36 + lhHit * 0.22 : 0.48;
    const ropeColor = isNight ? `rgba(182, 174, 158, ${ropeAlpha.toFixed(2)})` : `rgba(54, 38, 22, ${ropeAlpha.toFixed(2)})`;

    // Key spar coordinates (graceful historic yacht proportions!)
    const mainFootX = 8;
    const mainFootY = -16;
    const mainTopX = -9;
    const mainTopY = -176;
    const mainThroatX = 2;
    const mainThroatY = -114;
    const mainPeakX = -46;
    const mainPeakY = -142;
    const mainBoomEndX = -56;
    const mainBoomEndY = -33;

    const mizFootX = -58;
    const mizFootY = -19;
    const mizTopX = -71;
    const mizTopY = -114;
    const mizThroatX = -63;
    const mizThroatY = -82;
    const mizPeakX = -94;
    const mizPeakY = -98;
    const mizBoomEndX = -104;
    const mizBoomEndY = -32;

    const bowTipX = 136;
    const bowTipY = -42;

    // 1. Varnished spruce bowsprit + dolphin-striker
    ctx.strokeStyle = isNight ? '#4a2b14' : '#8b5225';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, -22);
    ctx.lineTo(bowTipX, bowTipY);
    ctx.stroke();

    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(96, -30);
    ctx.lineTo(96, -18); // dolphin-striker
    ctx.stroke();

    // 2. Standing & running rigging (real catenary slack on halyards & bobstay!)
    ctx.strokeStyle = ropeColor;
    ctx.lineWidth = 0.85;
    this.drawCatenaryLine(ctx, mainTopX, mainTopY + 5, bowTipX - 2, bowTipY + 1, 1.5); // outer jibstay
    this.drawCatenaryLine(ctx, -3, -138, 86, -29, 1.2); // inner forestay
    this.drawCatenaryLine(ctx, mainTopX, mainTopY + 4, mizTopX, mizTopY + 4, 3.8); // triatic stay
    this.drawCatenaryLine(ctx, mizTopX, mizTopY + 4, -95, -24, 1.8); // mizzen backstay
    this.drawCatenaryLine(ctx, 76, -8, 96, -18, 1.0); // lower bobstay
    this.drawCatenaryLine(ctx, 96, -18, bowTipX - 4, bowTipY + 2, 1.4); // outer bobstay
    this.drawCatenaryLine(ctx, mainTopX, mainTopY + 12, mainBoomEndX + 4, mainBoomEndY, 5.2); // catenary topping lift
    this.drawCatenaryLine(ctx, mainTopX, mainTopY + 14, mainPeakX + 8, mainPeakY + 3, 2.2); // peak halyard
    this.drawCatenaryLine(ctx, mizTopX, mizTopY + 8, mizBoomEndX + 4, mizBoomEndY, 3.4); // mizzen topping lift

    // Shrouds + horizontal ratline rungs
    ctx.beginPath();
    ctx.moveTo(-4, -142);
    ctx.lineTo(-14, -17);
    ctx.moveTo(-4, -142);
    ctx.lineTo(22, -16);
    ctx.moveTo(mizTopX + 2, mizTopY + 18);
    ctx.lineTo(-74, -20);
    ctx.stroke();

    ctx.lineWidth = 0.55;
    for (let r = 0; r < 9; r++) {
      const f = 0.2 + r * 0.088;
      const ly = -142 + (1 - f) * 125;
      const lx1 = -4 + (-14 - -4) * (1 - f);
      const lx2 = -4 + (22 - -4) * (1 - f);
      ctx.beginPath();
      ctx.moveTo(lx1, ly);
      ctx.lineTo(lx2, ly);
      ctx.stroke();
    }

    // 3. Stitched billowing canvas sails (draw behind masts/spars so wood spars sit in crisp relief!)
    // Aft Mizzen Sail
    this.drawSailPanel(
      ctx,
      [
        [mizThroatX, mizThroatY],
        [mizPeakX, mizPeakY],
        [mizBoomEndX, mizBoomEndY],
        [-60, -34]
      ],
      [
        [(mizThroatX + mizPeakX) * 0.5, (mizThroatY + mizPeakY) * 0.5 - 1.5],
        [(mizPeakX + mizBoomEndX) * 0.5 - billow * 0.55, (mizPeakY + mizBoomEndY) * 0.5],
        [-82, -32],
        [-62, -58]
      ],
      4,
      null,
      lhHit,
      isNight,
      isGoldenHour
    );

    // Classic Gaff Topsail soaring between mainmast head and gaff peak!
    this.drawSailPanel(
      ctx,
      [
        [mainTopX + 1, mainTopY + 4],
        [mainPeakX, mainPeakY],
        [mainThroatX, mainThroatY]
      ],
      [
        [(mainTopX + mainPeakX) * 0.5 - billow * 0.28, (mainTopY + mainPeakY) * 0.5],
        [(mainPeakX + mainThroatX) * 0.5, (mainPeakY + mainThroatY) * 0.5 + 1.5],
        [(mainThroatX + mainTopX) * 0.5, (mainThroatY + mainTopY) * 0.5]
      ],
      3,
      null,
      lhHit,
      isNight,
      isGoldenHour
    );

    // Main Gaff Mainsail
    this.drawSailPanel(
      ctx,
      [
        [mainThroatX, mainThroatY],
        [mainPeakX, mainPeakY],
        [mainBoomEndX, mainBoomEndY],
        [5, -36]
      ],
      [
        [(mainThroatX + mainPeakX) * 0.5, (mainThroatY + mainPeakY) * 0.5 - 2],
        [(mainPeakX + mainBoomEndX) * 0.5 - billow * 0.72, (mainPeakY + mainBoomEndY) * 0.5],
        [-25, -33],
        [4, -75]
      ],
      6,
      -54,
      lhHit,
      isNight,
      isGoldenHour
    );

    // Inner Staysail
    this.drawSailPanel(
      ctx,
      [
        [-2, -138],
        [84, -30],
        [8, -32]
      ],
      [
        [38 + billow * 0.4, -88],
        [46, -29],
        [3, -84]
      ],
      4,
      null,
      lhHit,
      isNight,
      isGoldenHour
    );

    // Outer Flying Jib reaching cleanly down to the bowsprit tip!
    this.drawSailPanel(
      ctx,
      [
        [mainTopX + 2, mainTopY + 8],
        [bowTipX - 2, bowTipY + 1],
        [70, -34]
      ],
      [
        [72 + billow * 0.55, -112],
        [102, -37],
        [32 + billow * 0.25, -98]
      ],
      4,
      null,
      lhHit,
      isNight,
      isGoldenHour
    );

    // 4. Raked Spruce Masts, Spreaders, Booms & Gaffs
    const drawSpar = (x1: number, y1: number, x2: number, y2: number, thickness: number) => {
      ctx.strokeStyle = isNight ? '#3d220f' : '#744019';
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Subtle moon/lighthouse rim highlight along left/top edge of spar
      ctx.strokeStyle = isNight
        ? `rgba(${Math.round(160 + lhHit * 92)}, ${Math.round(135 + lhHit * 85)}, ${Math.round(108 + lhHit * 30)}, ${(0.25 + lhHit * 0.4).toFixed(2)})`
        : 'rgba(232, 186, 128, 0.48)';
      ctx.lineWidth = Math.max(0.7, thickness * 0.28);
      ctx.beginPath();
      ctx.moveTo(x1 - thickness * 0.2, y1);
      ctx.lineTo(x2 - thickness * 0.2, y2);
      ctx.stroke();
    };

    drawSpar(mizFootX, mizFootY, mizTopX, mizTopY, 3.0);
    drawSpar(mizThroatX, mizThroatY, mizPeakX, mizPeakY, 2.0);
    drawSpar(-59, -34, mizBoomEndX, mizBoomEndY, 2.4);

    drawSpar(mainFootX, mainFootY, mainTopX, mainTopY, 4.4);
    drawSpar(-13, -138, 9, -138, 1.8); // wooden crosstree spreader
    drawSpar(mainThroatX, mainThroatY, mainPeakX, mainPeakY, 2.5);
    drawSpar(6, -36, mainBoomEndX, mainBoomEndY, 3.2);

    // Real multi-node cloth pennants fluttering in turbulent sea wind
    this.drawClothPennant(ctx, this.mainPennantNodes, mainTopX, mainTopY + 1, 28, 6.2, isNight ? '#7f1d1d' : '#b91c1c');
    this.drawClothPennant(ctx, this.ensignNodes, mizPeakX, mizPeakY + 1, 18, 5.0, isNight ? '#7f1d1d' : '#b91c1c');

    // Brass masthead truck finials
    ctx.fillStyle = isNight ? '#b58b3a' : '#eab654';
    ctx.beginPath();
    ctx.arc(mainTopX, mainTopY - 1.5, 2.0, 0, Math.PI * 2);
    ctx.arc(mizTopX, mizTopY - 1.2, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // 5. Helmsman silhouette in classic oilskin coat/hat standing clearly in open cockpit forward of mizzen!
    ctx.fillStyle = isNight ? '#0a0f18' : '#1e293b';
    ctx.beginPath();
    ctx.ellipse(-53, -27, 3.2, 7.0, 0.08, 0, Math.PI * 2); // coat torso
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-52.5, -36.2, 2.5, 0, Math.PI * 2); // head
    ctx.fill();
    // Classic sou'wester hat brim
    ctx.beginPath();
    ctx.moveTo(-57, -37.2);
    ctx.quadraticCurveTo(-52.5, -40.2, -48, -36.7);
    ctx.closePath();
    ctx.fill();

    // Spoked wooden ship's wheel in aft cockpit
    ctx.strokeStyle = isNight ? '#6e421e' : '#a8652c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-49, -24, 4.8, 0, Math.PI * 2);
    ctx.moveTo(-53.8, -24);
    ctx.lineTo(-44.2, -24);
    ctx.moveTo(-49, -28.8);
    ctx.lineTo(-49, -19.2);
    ctx.stroke();

    // 6. Varnished Teak Deckhouse Cabin, Mullioned Skylight & Warm Oil-Lamp Spill
    const cabinWarmGlow = isNight ? 0.42 + Math.sin(t * 6.5) * 0.05 : 0.08;
    const cabinGrad = ctx.createLinearGradient(-46, -32, 26, -14);
    cabinGrad.addColorStop(0, isNight ? '#44220f' : '#9c5222');
    cabinGrad.addColorStop(1, isNight ? '#1c0c04' : '#58280e');
    ctx.fillStyle = cabinGrad;
    ctx.beginPath();
    ctx.moveTo(-48, -16);
    ctx.lineTo(-46, -30);
    ctx.lineTo(24, -27);
    ctx.lineTo(29, -15);
    ctx.closePath();
    ctx.fill();

    // Subtle arched cambered oak roof + brass grab rail
    ctx.fillStyle = isNight ? '#2c160a' : '#bd763a';
    ctx.beginPath();
    ctx.moveTo(-51, -29.5);
    ctx.quadraticCurveTo(-10, -35.5, 29, -26.5);
    ctx.lineTo(26, -24.5);
    ctx.quadraticCurveTo(-10, -32, -49, -27.5);
    ctx.closePath();
    ctx.fill();

    // Glowing raised skylight hatch casting amber light onto base of mainsail!
    ctx.fillStyle = isNight ? '#3a1d0d' : '#85461b';
    ctx.fillRect(-19, -36, 20, 5.2);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(-16.5, -34.5, 15, 2.5);
    if (isNight) {
      const sGlow = ctx.createRadialGradient(-9, -34, 2, -9, -38, 28);
      sGlow.addColorStop(0, `rgba(254, 215, 118, ${(cabinWarmGlow * 0.65).toFixed(3)})`);
      sGlow.addColorStop(1, 'rgba(254, 215, 118, 0)');
      ctx.fillStyle = sGlow;
      ctx.beginPath();
      ctx.arc(-9, -38, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4 Brass-rimmed warm cabin portholes
    for (let p = 0; p < 4; p++) {
      const px = -34 + p * 16.5;
      const py = -22;
      if (isNight) {
        const pg = ctx.createRadialGradient(px, py, 1, px, py, 10);
        pg.addColorStop(0, `rgba(253, 212, 92, ${cabinWarmGlow.toFixed(2)})`);
        pg.addColorStop(1, 'rgba(253, 212, 92, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#a87c32';
      ctx.beginPath();
      ctx.arc(px, py, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(px, py, 1.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Classic lifebuoy ring hung aft on cabin bulkhead
    ctx.strokeStyle = isNight ? '#cbd5e1' : '#f8fafc';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-44, -22, 3.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(-44, -22, 3.4, -0.5, 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-44, -22, 3.4, Math.PI - 0.5, Math.PI + 0.5);
    ctx.stroke();

    // Brass foredeck pulpit rail & stanchions
    ctx.strokeStyle = isNight ? '#9a7838' : '#d6a44e';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(32, -17);
    ctx.lineTo(78, -28);
    ctx.moveTo(46, -15.5);
    ctx.lineTo(46, -20.5);
    ctx.moveTo(62, -18);
    ctx.lineTo(62, -24);
    ctx.stroke();

    // 7. Sleek Classic Carved Clinker Mahogany & Oak Hull (waterline anchored at y = 0!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-98, -25); // proud overhanging counter stern taffrail
    ctx.quadraticCurveTo(-2, -13.5, 86, -30); // sweeping graceful sheerline
    ctx.quadraticCurveTo(79, -11, 72, 0); // clipper bow entry slicing right into y=0
    ctx.quadraticCurveTo(64, 14, 50, 20); // forefoot plunging below waterline
    ctx.lineTo(-58, 20); // deep ballasted oak keel
    ctx.quadraticCurveTo(-72, 12, -74, 0); // sternpost rising cleanly through waterline
    ctx.quadraticCurveTo(-84, -12, -98, -25); // classic tucked counter overhang
    ctx.closePath();

    const hullGrad = ctx.createLinearGradient(0, -28, 0, 18);
    if (isNight) {
      // Moody dark varnished walnut silhouette at night, catching subtle golden warmth on lhHit
      hullGrad.addColorStop(0, lhHit > 0.15 ? '#7c401a' : '#3a1d0d');
      hullGrad.addColorStop(0.42, lhHit > 0.15 ? '#4c240d' : '#1f0f07');
      hullGrad.addColorStop(0.76, '#0d0603');
      hullGrad.addColorStop(1, '#360c0c');
    } else if (isGoldenHour) {
      hullGrad.addColorStop(0, '#ae5b26');
      hullGrad.addColorStop(0.45, '#6d3212');
      hullGrad.addColorStop(0.8, '#381808');
      hullGrad.addColorStop(1, '#5c1414');
    } else {
      hullGrad.addColorStop(0, '#a85a26');
      hullGrad.addColorStop(0.45, '#6b3212');
      hullGrad.addColorStop(0.8, '#3a1808');
      hullGrad.addColorStop(1, '#681616');
    }
    ctx.fillStyle = hullGrad;
    ctx.fill();
    ctx.clip();

    // Cached fine procedural wood grain overlaid subtly inside hull
    if (this.woodPattern) {
      ctx.fillStyle = this.woodPattern;
      ctx.fillRect(-102, -32, 194, 56);
    }

    // Subtle clinker/lapstrake plank seams with delicate beveled tops & shadowed overlaps
    for (let s = 0; s < 6; s++) {
      const sy = -20 + s * 3.6;
      ctx.strokeStyle = isNight ? 'rgba(6, 2, 1, 0.72)' : 'rgba(32, 12, 3, 0.45)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-100, sy - 1);
      ctx.quadraticCurveTo(0, sy + 4.2, 90, sy - 5);
      ctx.stroke();

      ctx.strokeStyle = isNight
        ? `rgba(255, 210, 152, ${(0.05 + lhHit * 0.18).toFixed(3)})`
        : 'rgba(255, 224, 184, 0.18)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-100, sy - 1.7);
      ctx.quadraticCurveTo(0, sy + 3.5, 90, sy - 5.7);
      ctx.stroke();
    }

    // Copper-oxide anti-fouling lower hull + crisp ivory boot-top stripe right near waterline (y=0)
    ctx.fillStyle = isNight ? '#3d0e0e' : '#7f1d1d';
    ctx.fillRect(-100, 1.8, 192, 22);
    ctx.strokeStyle = isNight ? 'rgba(220, 212, 192, 0.62)' : '#f2ebda';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-78, 1.4);
    ctx.quadraticCurveTo(0, 2.2, 74, 1.0);
    ctx.stroke();

    // Dynamic golden Fresnel bounce illuminating upper plank sheen & bow trailboard
    if (lhHit > 0.08) {
      const sweepRim = ctx.createLinearGradient(0, -29, 0, -10);
      sweepRim.addColorStop(0, `rgba(255, 232, 158, ${(lhHit * 0.42).toFixed(3)})`);
      sweepRim.addColorStop(1, 'rgba(255, 232, 158, 0)');
      ctx.fillStyle = sweepRim;
      ctx.fillRect(-98, -32, 188, 24);
    }
    ctx.restore();

    // Carved honey-oak gunwale rail + subtle gilded sheer pinstripe cove line
    ctx.strokeStyle = isNight ? (lhHit > 0.15 ? '#c2803c' : '#633716') : '#c68344';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-98, -25);
    ctx.quadraticCurveTo(-2, -13.5, 86, -30);
    ctx.stroke();

    ctx.strokeStyle = isNight ? `rgba(226, 178, 86, ${(0.35 + lhHit * 0.5).toFixed(2)})` : 'rgba(244, 206, 126, 0.8)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-92, -21);
    ctx.quadraticCurveTo(-2, -9.8, 81, -26);
    ctx.stroke();

    // Carved gilded bow scrollwork trailboard under the stemhead
    ctx.strokeStyle = isNight ? '#b5883a' : '#e6b85a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(74, -22);
    ctx.quadraticCurveTo(82, -24, 88, -28);
    ctx.stroke();

    // 8. Pendulum-swung brass bow oil lantern on curved iron davit (NO hard triangle searchlight!)
    const pivotX = 87;
    const pivotY = -36;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(79, -29);
    ctx.quadraticCurveTo(82, -37.5, pivotX, pivotY);
    ctx.stroke();

    const dropLen = 6.2;
    const bulbX = pivotX + Math.sin(this.lanternAngle) * dropLen;
    const bulbY = pivotY + Math.cos(this.lanternAngle) * dropLen;

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(-this.lanternAngle);
    ctx.strokeStyle = '#a87c32';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 3.0);
    ctx.stroke();
    ctx.fillStyle = '#8b6324';
    ctx.fillRect(-2.1, 3.0, 4.2, 1.5);
    ctx.fillRect(-2.0, 7.6, 4.0, 1.4);
    ctx.restore();

    // Organic soft warm oil-lamp mist halo + gentle directional spill onto bowsprit, lower jib & bow foam
    if (isNight) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const lGlow = ctx.createRadialGradient(bulbX, bulbY, 1, bulbX, bulbY, 42);
      lGlow.addColorStop(0, 'rgba(255, 248, 200, 0.94)');
      lGlow.addColorStop(0.24, 'rgba(251, 191, 64, 0.36)');
      lGlow.addColorStop(0.6, 'rgba(234, 150, 40, 0.11)');
      lGlow.addColorStop(1, 'rgba(234, 150, 40, 0)');
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY, 42, 0, Math.PI * 2);
      ctx.fill();

      // Elongated soft warm amber wash catching the wooden bowsprit and nearest cutwater mist
      const wash = ctx.createRadialGradient(bulbX + 18, bulbY + 14, 2, bulbX + 18, bulbY + 14, 48);
      wash.addColorStop(0, 'rgba(253, 212, 118, 0.18)');
      wash.addColorStop(1, 'rgba(253, 212, 118, 0)');
      ctx.fillStyle = wash;
      ctx.beginPath();
      ctx.ellipse(bulbX + 18, bulbY + 14, 48, 22, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#fef3b0';
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 2.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
