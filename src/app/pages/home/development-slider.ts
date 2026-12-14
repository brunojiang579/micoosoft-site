import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { sliderArt } from './slider-art';

const slides = [
  {
    title: 'Shape the architecture',
    description:
      'Connect the pieces, clarify the boundaries, and make a plan people can build from.',
    category: 'SYSTEM DESIGN',
  },
  {
    title: 'Make changes visible',
    description: 'A thoughtful review turns small, clear changes into useful progress.',
    category: 'CODE REVIEW',
  },
  {
    title: 'Ship with confidence',
    description: 'A clear path from a checked change to working software in your hands.',
    category: 'DELIVERY PIPELINE',
  },
  {
    title: 'Turn data into direction',
    description: 'Bring information into focus so teams can decide what to do next.',
    category: 'DATA ENGINEERING',
  },
  {
    title: 'Work as one team',
    description: 'A shared view of the work keeps decisions, owners, and next steps connected.',
    category: 'TEAM COLLABORATION',
  },
] as const;

@Component({
  selector: 'site-development-slider',
  templateUrl: './development-slider.html',
  styleUrl: './development-slider.css',
})
export class DevelopmentSlider implements OnInit, OnDestroy {
  protected readonly slides = slides;
  protected readonly artwork: readonly SafeHtml[];
  protected readonly index = signal(0);
  protected readonly paused = signal(true);
  protected readonly reducedMotion = signal(false);
  private readonly media = window.matchMedia('(prefers-reduced-motion: reduce)');
  private timer: ReturnType<typeof setInterval> | undefined;
  private pointerPauseGuard = false;

  constructor(sanitizer: DomSanitizer) {
    this.artwork = sliderArt.map((svg) => sanitizer.bypassSecurityTrustHtml(svg));
    this.reducedMotion.set(this.media.matches);
    this.paused.set(this.media.matches);
  }

  ngOnInit(): void {
    this.media.addEventListener('change', this.onMotionChange);
    if (!this.media.matches) this.setPaused(false);
  }

  ngOnDestroy(): void {
    this.media.removeEventListener('change', this.onMotionChange);
    this.clearTimer();
  }

  protected get slide() {
    return slides[this.index()];
  }
  protected get liveMode(): 'off' | 'polite' {
    return this.paused() ? 'polite' : 'off';
  }
  protected get count(): string {
    return `0${this.index() + 1} / 05 · ${this.slide.category}`;
  }

  protected setSlide(next: number): void {
    this.index.set((next + slides.length) % slides.length);
  }

  protected chooseSlide(next: number): void {
    this.setPaused(true);
    this.setSlide(next);
  }

  protected onFocusIn(): void {
    if (!this.paused()) this.setPaused(true);
  }

  protected onPausePointerDown(event: PointerEvent, button: HTMLButtonElement): void {
    this.pointerPauseGuard = !this.paused() && document.activeElement !== button;
  }

  protected toggle(event: MouseEvent): void {
    if (this.reducedMotion()) return;
    if (event.detail > 0 && this.pointerPauseGuard) {
      this.pointerPauseGuard = false;
      return;
    }
    this.pointerPauseGuard = false;
    this.setPaused(!this.paused());
  }

  private readonly onMotionChange = (event: MediaQueryListEvent): void => {
    this.reducedMotion.set(event.matches);
    if (event.matches) this.setPaused(true);
    else this.setPaused(true); // A cleared preference never restarts without explicit Resume.
  };

  private setPaused(paused: boolean): void {
    this.paused.set(this.reducedMotion() || paused);
    this.clearTimer();
    if (!this.paused()) this.timer = setInterval(() => this.setSlide(this.index() + 1), 6000);
  }

  private clearTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}
