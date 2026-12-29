/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SoftButton } from './SoftButton';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  declare readonly props: Readonly<Props>;

  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (!this.state.hasError) return this.props.children;

    return this.props.fallback ?? (
      <main className="reader-gutter py-12">
        <div className="reading-column space-y-4">
          <div role="alert" className="space-y-2">
            <h1 className="type-serif-title-page">Parichay couldn’t open this page</h1>
            <p className="type-body">Check your connection and try again. Reloading or going home clears any draft held only in this tab.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SoftButton onClick={() => window.location.reload()}>Reload page</SoftButton>
            <SoftButton variant="secondary" onClick={() => window.location.replace('/')}>Go home</SoftButton>
          </div>
        </div>
      </main>
    );
  }
}
