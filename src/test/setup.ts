import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom prints "Not implemented: Window's scrollTo() method" on every call.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
});
