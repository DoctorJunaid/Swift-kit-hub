import React, { useState, useEffect } from 'react';
import { WifiOff, CheckCircle2, ShieldCheck } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [wasOffline, setWasOffline] = useState<boolean>(false);
  const [showReconnected, setShowReconnected] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        setShowReconnected(true);
        const timer = setTimeout(() => {
          setShowReconnected(false);
          setWasOffline(false);
        }, 3500);
        return () => clearTimeout(timer);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      setIsDismissed(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline]);

  if (isOnline && !showReconnected) return null;
  if (!isOnline && isDismissed) return null;

  return (
    <aside
      aria-label="Offline Mode Status"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div
        className={`px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-md border flex items-center justify-between gap-3 ${
          !isOnline
            ? 'bg-[#18181B]/95 text-white border-amber-500/30 shadow-amber-950/20'
            : 'bg-emerald-950/95 text-emerald-100 border-emerald-500/30 shadow-emerald-950/20'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              !isOnline ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/20 text-emerald-300'
            }`}
          >
            {!isOnline ? <WifiOff className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {!isOnline ? 'Offline Mode Active' : 'Back Online'}
              </span>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-400/10 text-amber-300 border border-amber-400/20">
                  <ShieldCheck className="w-2.5 h-2.5" /> 100% Air-Gapped
                </span>
              )}
            </div>
            <p className="text-[12px] text-zinc-300 truncate">
              {!isOnline
                ? 'All calculators & tools run client-side in memory.'
                : 'Network connection restored successfully.'}
            </p>
          </div>
        </div>

        {!isOnline && (
          <button
            onClick={() => setIsDismissed(true)}
            aria-label="Dismiss offline banner"
            className="text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors shrink-0 font-medium"
          >
            Got it
          </button>
        )}
      </div>
    </aside>
  );
};
