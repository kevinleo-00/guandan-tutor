import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Localized } from '../i18n';

// Both languages are shown at once because the locale itself may be what broke.
const TITLE: Localized = { en: 'Something went wrong', zh: '出错了' };
const BODY: Localized = {
  en: 'Please reload the page to try again.',
  zh: '请重新加载页面再试一次。',
};
const RELOAD: Localized = { en: 'Reload', zh: '重新加载' };

interface State {
  failed: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Guandan Tutor crashed', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto flex min-h-dvh max-w-content flex-col justify-center gap-4 p-6">
        <div role="alert" className="alert alert-error flex flex-col items-start gap-3">
          <div lang="en">
            <h1 className="text-lg font-bold">{TITLE.en}</h1>
            <p>{BODY.en}</p>
          </div>
          <div lang="zh-CN">
            <h1 className="text-lg font-bold">{TITLE.zh}</h1>
            <p>{BODY.zh}</p>
          </div>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            <span lang="en">{RELOAD.en}</span> / <span lang="zh-CN">{RELOAD.zh}</span>
          </button>
        </div>
      </main>
    );
  }
}
