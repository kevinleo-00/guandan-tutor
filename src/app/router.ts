import { useSyncExternalStore } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'lesson'; id: string }
  | { name: 'practice' }
  | { name: 'glossary' }
  | { name: 'notFound' };

function decode(segment: string): string | undefined {
  try {
    return decodeURIComponent(segment);
  } catch {
    return undefined;
  }
}

export function parseHash(hash: string): Route {
  if (hash === '' || hash === '#' || hash === '#/') return { name: 'home' };
  if (!hash.startsWith('#/')) return { name: 'notFound' };

  const path = hash.slice(2).replace(/\/$/, '');
  const [first, ...rest] = path.split('/');
  if (rest.length === 0 && first === 'practice') return { name: 'practice' };
  if (rest.length === 0 && first === 'glossary') return { name: 'glossary' };
  if (first === 'lesson' && rest.length === 1 && rest[0]) {
    const id = decode(rest[0]);
    if (id) return { name: 'lesson', id };
  }
  return { name: 'notFound' };
}

/** The hash for a route, for example '#/lesson/bombs'. */
export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'lesson':
      return `#/lesson/${encodeURIComponent(route.id)}`;
    case 'practice':
      return '#/practice';
    case 'glossary':
      return '#/glossary';
    case 'notFound':
      return '#/not-found';
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getHash = () => window.location.hash;

/** The current route, re-rendering on every hash change. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash);
  return parseHash(hash);
}
