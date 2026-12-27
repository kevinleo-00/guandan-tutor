import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider, type Locale } from '../../i18n';
import { Mascot, type MascotMood } from './Mascot';

vi.mock('react-kawaii', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-kawaii')>();
  return {
    ...actual,
    Cat: (props: ComponentProps<typeof actual.Cat>) => (
      <span data-testid="cat" data-kawaii-mood={props.mood}>
        <actual.Cat {...props} />
      </span>
    ),
  };
});

function renderMascot(props: ComponentProps<typeof Mascot>, locale: Locale = 'en') {
  return render(
    <LocaleProvider initial={locale}>
      <Mascot {...props} />
    </LocaleProvider>,
  );
}

describe('Mascot', () => {
  it.each<[MascotMood, string]>([
    ['happy', 'happy'],
    ['calm', 'blissful'],
    ['cheer', 'excited'],
    ['oops', 'sad'],
  ])('maps mood %s to the kawaii %s cat', (mood, kawaii) => {
    const { container } = renderMascot({ mood });
    expect(screen.getByTestId('cat')).toHaveAttribute('data-kawaii-mood', kawaii);
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('bounces only when cheering, and only when motion is allowed', () => {
    const { container, rerender } = renderMascot({ mood: 'cheer' });
    const root = container.firstElementChild!;
    expect(root.className).toMatch(/\bmotion-safe:animate-bounce\b/);
    expect(root.className).not.toMatch(/(^|\s)animate-bounce\b/);

    rerender(
      <LocaleProvider initial="en">
        <Mascot mood="happy" />
      </LocaleProvider>,
    );
    expect(container.firstElementChild!.className).not.toMatch(/animate-bounce/);
  });

  it('is hidden from assistive technology without a label', () => {
    const { container } = renderMascot({ mood: 'happy' });
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it.each<[Locale, string]>([
    ['en', 'Mimi the cat'],
    ['zh', '小猫咪咪'],
  ])('is a labelled image in %s when given a label', (locale, name) => {
    const { container } = renderMascot(
      { mood: 'calm', label: { en: 'Mimi the cat', zh: '小猫咪咪' } },
      locale,
    );
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute('aria-hidden');
  });

  it('honours the size prop', () => {
    const { container } = renderMascot({ mood: 'happy', size: 64 });
    expect(container.querySelector('svg')).toHaveAttribute('width', '64');
  });
});
