'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';
import { clearStaleRiceStorage } from '@/components/layout/workspace-error-boundary';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[RICE RouteError]', error);
  }, [error]);

  const handleResetCache = () => {
    clearStaleRiceStorage();
    window.location.reload();
  };

  return (
    <main className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-16">
      <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              RICE OS · Client Recovery
            </p>
            <h1 className="text-lg font-semibold text-slate-950">
              Something went wrong loading this view
            </h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Stale browser plot cache or a stale deployment chunk can trigger a client exception. Clearing local plot state and reloading restores defaults safely.
        </p>
        {error?.message && (
          <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
            {error.message}
          </pre>
        )}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleResetCache}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Stale Plot Cache &amp; Reload
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>
        </div>
      </div>
    </main>
  );
}
