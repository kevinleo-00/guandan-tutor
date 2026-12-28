import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ERROR_BODY, ERROR_TITLE, RELOAD } from './strings';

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
            <h1 className="text-lg font-bold">{ERROR_TITLE.en}</h1>
            <p>{ERROR_BODY.en}</p>
          </div>
          <div lang="zh-CN">
            <h1 className="text-lg font-bold">{ERROR_TITLE.zh}</h1>
            <p>{ERROR_BODY.zh}</p>
          </div>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            <span lang="en">{RELOAD.en}</span> / <span lang="zh-CN">{RELOAD.zh}</span>
          </button>
        </div>
      </main>
    );
  }
}
