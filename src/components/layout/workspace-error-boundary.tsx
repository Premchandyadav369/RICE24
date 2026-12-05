'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

interface Props {
  children: ReactNode;
  label?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

const RICE_STORAGE_KEYS = [
  'rice_os_active_plot_v1',
  'rice_os_lang_v1',
  'rice_khata_v1',
  'rice_saved_plot_v1',
];

export function clearStaleRiceStorage() {
  try {
    for (const key of RICE_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export class WorkspaceErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected workspace rendering error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[RICE WorkspaceErrorBoundary]', error, info?.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  handleClearAndReload = () => {
    clearStaleRiceStorage();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-slate-900 shadow-sm">
          <div className="flex flex-wrap items-start gap-3">
            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-[220px]">
              <h3 className="text-base font-semibold text-slate-950">
                {this.props.label ? `${this.props.label} hit a recoverable error` : 'Workspace module hit a recoverable error'}
              </h3>
              <p className="mt-1 text-sm text-slate-700">
                This usually happens from stale cached plot data or an offline browser chunk. Resetting local plot cache or retrying restores the workspace immediately.
              </p>
              {this.state.message && (
                <pre className="mt-2 overflow-x-auto rounded-lg border border-amber-200/80 bg-white/80 px-3 py-2 font-mono text-xs text-slate-700">
                  {this.state.message}
                </pre>
              )}
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={this.handleClearAndReload}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Stale Plot Cache &amp; Reload
                </button>
                <button
                  type="button"
                  onClick={this.handleRetry}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Module
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
