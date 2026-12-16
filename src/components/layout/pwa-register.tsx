'use client';

import { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { flushOfflineQueue, getOfflineQueue } from '@/lib/offline-queue';
import { useToast } from '@/hooks/use-toast';

export default function PwaRegister() {
  const [offline, setOffline] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setOffline(!navigator.onLine);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Non-blocking in restricted origins
      });
    }

    const syncNow = async () => {
      const q = await getOfflineQueue();
      setQueuedCount(q.length);
      if (navigator.onLine && q.length > 0) {
        const synced = await flushOfflineQueue();
        if (synced > 0) {
          const remaining = await getOfflineQueue();
          setQueuedCount(remaining.length);
          toast({
            title: 'Offline Field Actions Synced',
            description: `Replayed ${synced} queued transaction(s) cleanly upon reconnect.`,
          });
        }
      }
    };

    void syncNow();

    const onOnline = () => {
      setOffline(false);
      void syncNow();
    };
    const onOffline = () => {
      setOffline(true);
      void getOfflineQueue().then((q) => setQueuedCount(q.length));
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('rice:offline-queued', () => {
      void getOfflineQueue().then((q) => setQueuedCount(q.length));
    });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [toast]);

  if (!offline && queuedCount === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-amber-300 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      {offline ? (
        <>
          <WifiOff className="h-4 w-4 text-amber-400" />
          <span>Offline Mode Active · {queuedCount} queued</span>
        </>
      ) : (
        <>
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
          <span>Syncing {queuedCount} offline record(s)...</span>
        </>
      )}
    </div>
  );
}
