import Lenis from 'lenis';

let activeLenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  activeLenis = instance;
}

/**
 * Smoothly glides to a vertical pixel position or CSS selector using Lenis when active,
 * falling back cleanly to native window.scrollTo.
 */
export function smoothScrollTo(
  target: number | string | HTMLElement,
  options?: { immediate?: boolean; offset?: number }
) {
  if (typeof window === 'undefined') return;

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      immediate: options?.immediate ?? false,
      offset: options?.offset ?? 0,
      duration: options?.immediate ? 0 : 1.0,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({
      top: target + (options?.offset ?? 0),
      behavior: options?.immediate ? 'auto' : 'smooth',
    });
  } else if (typeof target === 'string') {
    const el = document.querySelector<HTMLElement>(target);
    if (el) {
      const y = window.scrollY + el.getBoundingClientRect().top + (options?.offset ?? 0);
      window.scrollTo({ top: y, behavior: options?.immediate ? 'auto' : 'smooth' });
    }
  } else {
    const y = window.scrollY + target.getBoundingClientRect().top + (options?.offset ?? 0);
    window.scrollTo({ top: y, behavior: options?.immediate ? 'auto' : 'smooth' });
  }
}

export function setSmoothScrollPaused(paused: boolean) {
  if (!activeLenis) return;
  if (paused) {
    activeLenis.stop();
  } else {
    activeLenis.start();
  }
}
