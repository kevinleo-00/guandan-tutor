function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** A confetti burst. Loads canvas-confetti on first use; does nothing under reduced motion. */
export function celebrate(): void {
  if (prefersReducedMotion()) return;
  import('canvas-confetti')
    .then(({ default: confetti }) => {
      void confetti({
        particleCount: 120,
        spread: 75,
        origin: { y: 0.7 },
        colors: ['#FFD3B6', '#A8E6CF', '#B5D8FF', '#D7C4F2', '#FFF1A8'],
        disableForReducedMotion: true,
      });
    })
    .catch(() => {
      // Decoration only: a failed load or a missing canvas must never break the page.
    });
}
