import { Component, type ReactNode } from 'react';
import i18n from '../lib/i18n';
import { Oly } from './Oly';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-16 text-center">
        <Oly size={110} mood="thinking" />
        <h1 className="text-2xl font-black">{i18n.t('errors.crashTitle')}</h1>
        <p className="text-ink-soft">{i18n.t('errors.crashText')}</p>
        <button className="rounded-2xl bg-brand px-5 py-2.5 font-bold text-white" onClick={() => { this.setState({ error: null }); window.location.hash = '#/'; }}>{i18n.t('notFound.home')}</button>
      </div>
    );
  }
}
