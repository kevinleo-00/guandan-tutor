import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { href, parseHash, useRoute, type Route } from './router';

describe('parseHash', () => {
  it.each<[string, Route]>([
    ['', { name: 'home' }],
    ['#', { name: 'home' }],
    ['#/', { name: 'home' }],
    ['#/lesson/table-and-teams', { name: 'lesson', id: 'table-and-teams' }],
    ['#/lesson/bombs', { name: 'lesson', id: 'bombs' }],
    ['#/lesson/bombs/', { name: 'lesson', id: 'bombs' }],
    ['#/lesson/%E7%82%B8%E5%BC%B9', { name: 'lesson', id: '炸弹' }],
    ['#/practice', { name: 'practice' }],
    ['#/practice/', { name: 'practice' }],
    ['#/glossary', { name: 'glossary' }],
  ])('parses %j', (hash, want) => {
    expect(parseHash(hash)).toEqual(want);
  });

  it.each([
    '#/nope',
    '#/lesson',
    '#/lesson/',
    '#/lesson/a/b',
    '#/lesson/%E0%A4%A',
    '#/Practice',
    '#/practice/extra',
    '#practice',
    '#//',
    '#/not-found',
    'garbage',
  ])('treats %j as not found', (hash) => {
    expect(parseHash(hash)).toEqual({ name: 'notFound' });
  });
});

describe('href', () => {
  it.each<[Route, string]>([
    [{ name: 'home' }, '#/'],
    [{ name: 'lesson', id: 'bombs' }, '#/lesson/bombs'],
    [{ name: 'practice' }, '#/practice'],
    [{ name: 'glossary' }, '#/glossary'],
    [{ name: 'notFound' }, '#/not-found'],
  ])('builds the hash for %j', (route, want) => {
    expect(href(route)).toBe(want);
  });

  it.each<Route>([
    { name: 'home' },
    { name: 'lesson', id: 'tribute' },
    { name: 'lesson', id: '炸弹 / x' },
    { name: 'practice' },
    { name: 'glossary' },
    { name: 'notFound' },
  ])('round-trips %j through parseHash', (route) => {
    expect(parseHash(href(route))).toEqual(route);
  });
});

describe('useRoute', () => {
  afterEach(() => {
    window.location.hash = '';
  });

  it('follows hash changes', () => {
    window.location.hash = '#/practice';
    const { result } = renderHook(() => useRoute());
    expect(result.current).toEqual({ name: 'practice' });

    act(() => {
      window.location.hash = '#/lesson/tribute';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current).toEqual({ name: 'lesson', id: 'tribute' });
  });
});
