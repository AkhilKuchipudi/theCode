import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-wavy-wordmark',
  standalone: true,
  template: `
    <span [class]="'wavy-wordmark wavy-wordmark--' + size">
      <svg
        class="water-wordmark-svg"
        viewBox="115 18 770 170"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="theCode"
      >
        <defs>
          <clipPath [attr.id]="clipId">
            <text
              x="500"
              y="160"
              text-anchor="middle"
              class="water-wordmark-text"
            >theCode</text>
          </clipPath>

          <linearGradient [attr.id]="baseId" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="2000" y2="120">
            <stop offset="0%" stop-color="#4285F4" />
            <stop offset="7%" stop-color="#00D4FF" />
            <stop offset="14%" stop-color="#34A853" />
            <stop offset="21%" stop-color="#00E5A3" />
            <stop offset="28%" stop-color="#FBBC05" />
            <stop offset="35%" stop-color="#FF6B4A" />
            <stop offset="42%" stop-color="#EA4335" />
            <stop offset="46%" stop-color="#7C3AED" />
            <stop offset="50%" stop-color="#4285F4" />
            <stop offset="57%" stop-color="#00D4FF" />
            <stop offset="64%" stop-color="#34A853" />
            <stop offset="71%" stop-color="#00E5A3" />
            <stop offset="78%" stop-color="#FBBC05" />
            <stop offset="85%" stop-color="#FF6B4A" />
            <stop offset="92%" stop-color="#EA4335" />
            <stop offset="96%" stop-color="#7C3AED" />
            <stop offset="100%" stop-color="#4285F4" />
          </linearGradient>

          <radialGradient [attr.id]="cyanId" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.92" />
            <stop offset="55%" stop-color="#4285F4" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#4285F4" stop-opacity="0" />
          </radialGradient>

          <radialGradient [attr.id]="greenId" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00E5A3" stop-opacity="0.9" />
            <stop offset="55%" stop-color="#34A853" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#34A853" stop-opacity="0" />
          </radialGradient>

          <radialGradient [attr.id]="yellowId" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FBBC05" stop-opacity="0.92" />
            <stop offset="55%" stop-color="#FF6B4A" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#FF6B4A" stop-opacity="0" />
          </radialGradient>

          <radialGradient [attr.id]="redId" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#EA4335" stop-opacity="0.9" />
            <stop offset="55%" stop-color="#7C3AED" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#7C3AED" stop-opacity="0" />
          </radialGradient>
        </defs>

        <g [attr.clip-path]="'url(#' + clipId + ')'">
          <rect x="0" y="0" width="2000" height="220" [attr.fill]="'url(#' + baseId + ')'" class="flow-stream" />
          <ellipse cx="200" cy="110" rx="280" ry="170" [attr.fill]="'url(#' + cyanId + ')'" class="wavy-blob-1" />
          <ellipse cx="460" cy="120" rx="280" ry="170" [attr.fill]="'url(#' + greenId + ')'" class="wavy-blob-2" />
          <ellipse cx="700" cy="100" rx="270" ry="165" [attr.fill]="'url(#' + yellowId + ')'" class="wavy-blob-3" />
          <ellipse cx="900" cy="115" rx="280" ry="170" [attr.fill]="'url(#' + redId + ')'" class="wavy-blob-4" />
        </g>
      </svg>
    </span>
  `
})
export class WavyWordmarkComponent {
  private static nextId = 0;

  @Input() size: 'nav' | 'sm' | 'giant' | 'inline' = 'nav';

  private readonly uid = ++WavyWordmarkComponent.nextId;
  readonly clipId = `tcClip-${this.uid}`;
  readonly baseId = `tcBase-${this.uid}`;
  readonly cyanId = `tcCyan-${this.uid}`;
  readonly greenId = `tcGreen-${this.uid}`;
  readonly yellowId = `tcYellow-${this.uid}`;
  readonly redId = `tcRed-${this.uid}`;
}
