import { afterEach, describe, expect, it, vi } from 'vitest';
import { celebrate } from './celebrate';

const confetti = vi.hoisted(() => vi.fn());
vi.mock('canvas-confetti', () => ({ default: confetti }));

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduce && query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe('celebrate', () => {
  afterEach(() => {
    confetti.mockReset();
    // jsdom has no matchMedia; restore that.
    delete (window as Partial<Window>).matchMedia;
  });

  it('fires confetti with the reduced-motion switch on', async () => {
    mockReducedMotion(false);
    celebrate();
    await vi.waitFor(() => expect(confetti).toHaveBeenCalledTimes(1));
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({ disableForReducedMotion: true }),
    );
  });

  it('does nothing when the user prefers reduced motion', async () => {
    mockReducedMotion(true);
    celebrate();
    await new Promise((r) => setTimeout(r, 20));
    expect(confetti).not.toHaveBeenCalled();
  });

  it('still works where matchMedia is missing', async () => {
    celebrate();
    await vi.waitFor(() => expect(confetti).toHaveBeenCalledTimes(1));
  });

  it('never throws when loading confetti fails', async () => {
    mockReducedMotion(false);
    confetti.mockImplementation(() => {
      throw new Error('no canvas');
    });
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => celebrate()).not.toThrow();
    await vi.waitFor(() => expect(confetti).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(errors).not.toHaveBeenCalled();
  });
});
