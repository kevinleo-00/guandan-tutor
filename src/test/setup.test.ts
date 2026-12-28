import { describe, expect, it, vi } from 'vitest';

describe('test setup', () => {
  it('stubs window.scrollTo so jsdom does not warn', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.scrollTo(0, 100);
    expect(error).not.toHaveBeenCalled();
  });
});
