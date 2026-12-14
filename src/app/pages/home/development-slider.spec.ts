import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DevelopmentSlider } from './development-slider';

describe('DevelopmentSlider interactions', () => {
  let motionChange: ((event: MediaQueryListEvent) => void) | undefined;
  let slider: DevelopmentSlider;
  const sanitizer = { bypassSecurityTrustHtml: (value: string) => value } as never;

  beforeEach(() => {
    vi.useFakeTimers();
    motionChange = undefined;
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => (motionChange = cb),
      removeEventListener: vi.fn(),
    }));
    slider = new DevelopmentSlider(sanitizer);
    slider.ngOnInit();
  });

  afterEach(() => {
    slider.ngOnDestroy();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('autoplays every six seconds and pauses when keyboard focus enters', () => {
    vi.advanceTimersByTime(5999);
    expect((slider as any).index()).toBe(0);
    vi.advanceTimersByTime(1);
    expect((slider as any).index()).toBe(1);
    (slider as any).onFocusIn();
    vi.advanceTimersByTime(12000);
    expect((slider as any).index()).toBe(1);
    expect((slider as any).paused()).toBe(true);
  });

  it('treats keyboard Enter and Space click activations as explicit Resume', () => {
    (slider as any).setPaused(true);
    for (const key of ['Enter', ' ']) {
      const button = document.createElement('button');
      button.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      (slider as any).toggle(new MouseEvent('click', { detail: 0 }));
      expect((slider as any).paused()).toBe(false);
      (slider as any).setPaused(true);
    }
    expect((slider as any).paused()).toBe(true);
  });

  it('keeps the pointer focus pause stopped, but lets a focused Pause button toggle', () => {
    const button = document.createElement('button');
    document.body.append(button);
    (slider as any).onPausePointerDown(new PointerEvent('pointerdown'), button);
    (slider as any).onFocusIn();
    (slider as any).toggle(new MouseEvent('click', { detail: 1 }));
    expect((slider as any).paused()).toBe(true);

    button.focus();
    (slider as any).setPaused(false);
    (slider as any).onPausePointerDown(new PointerEvent('pointerdown'), button);
    (slider as any).toggle(new MouseEvent('click', { detail: 1 }));
    expect((slider as any).paused()).toBe(true);
    button.remove();
  });

  it('disables rotation for reduced motion and stays stopped when the preference clears', () => {
    motionChange?.({ matches: true } as MediaQueryListEvent);
    expect((slider as any).reducedMotion()).toBe(true);
    expect((slider as any).paused()).toBe(true);
    (slider as any).chooseSlide(3);
    expect((slider as any).index()).toBe(3);
    motionChange?.({ matches: false } as MediaQueryListEvent);
    expect((slider as any).paused()).toBe(true);
    expect((slider as any).liveMode).toBe('polite');
    (slider as any).toggle(new MouseEvent('click', { detail: 0 }));
    expect((slider as any).paused()).toBe(false);
  });

  it('announces slide changes politely while stopped and turns announcements off during autoplay', () => {
    expect((slider as any).liveMode).toBe('off');
    (slider as any).chooseSlide(2);
    expect((slider as any).liveMode).toBe('polite');
    expect((slider as any).index()).toBe(2);
  });
});
