'use client';

import { useEffect } from 'react';

const RICE_STORAGE_KEYS = [
  'rice_os_active_plot_v1',
  'rice_os_lang_v1',
  'rice_khata_v1',
  'rice_saved_plot_v1',
];

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[RICE GlobalError]', error);
  }, [error]);

  const handleClearAndReload = () => {
    try {
      for (const key of RICE_STORAGE_KEYS) {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage access errors
    }
    window.location.href = '/';
  };

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans antialiased">
        <div className="max-w-lg w-full rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-xl">
          <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            RICE OS · Recovery Mode
          </div>
          <h1 className="mt-1 text-xl font-semibold text-white">
            Application recovered from a client error
          </h1>
          <p className="mt-2.5 text-sm text-slate-300">
            Cached plot settings from an earlier build or an interrupted network chunk prevented the page from rendering cleanly.
          </p>
          {error?.message && (
            <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-amber-300">
              {error.message}
            </pre>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleClearAndReload}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              Clear Stale Plot Cache &amp; Reload
            </button>
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
            >
              Retry Render
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
