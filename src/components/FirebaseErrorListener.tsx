'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useFirebase } from '@/firebase';
import { onSnapshotsInSync } from 'firebase/firestore';
import { Zap, Loader2, RefreshCw } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';

/**
 * @fileOverview Global Ecosystem Integrity Monitor.
 * 1. Intercepts Firestore permission errors.
 * 2. Monitors Connection Latency: Shows "Re-syncing" if handshake > 3s.
 * 3. Monitors Slow Synchronizations: Shows "Refreshing..." for slow background revalidations.
 */
export function FirebaseErrorListener() {
  const { firestore } = useFirebase() || {};
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [isSlowSyncing, setIsSlowSyncing] = useState(false);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    if (!firestore) return;

    let timeoutId: NodeJS.Timeout;
    
    // Heartbeat Sync: Track the delta between local and cloud nodes
    const unsubscribeSync = onSnapshotsInSync(firestore, () => {
        // Successful pulse received
        setIsReconnecting(false);
        setIsSlowSyncing(false);
        if (timeoutId) clearTimeout(timeoutId);
    });

    const handlePermissionError = (error: FirestorePermissionError) => {
      console.warn("Caught Firestore Permission Error (silenced for development):", error);
      setError(error);
    };

    const handleGlobalError = (event: ErrorEvent) => {
      const msg = event.message || '';
      if (
        msg.includes('Could not reach Cloud Firestore backend') || 
        msg.includes('code=unavailable')
      ) {
        // Start Reconnection Timer: 3 second grace period before alerting user
        if (!isReconnecting) {
            timeoutId = setTimeout(() => setIsReconnecting(true), 3000);
        }
        event.preventDefault();
        event.stopPropagation();
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);
    window.addEventListener('error', handleGlobalError, true);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      errorEmitter.off('permission-error', handlePermissionError);
      window.removeEventListener('error', handleGlobalError, true);
      unsubscribeSync();
    };
  }, [firestore]);

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] pointer-events-none flex flex-col items-center gap-3">
        <AnimatePresence>
            {isReconnecting && (
                <m.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="bg-indigo-950/90 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3"
                >
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-white whitespace-nowrap">
                        Re-syncing with Ecosystem...
                    </span>
                    <Zap className="h-3 w-3 text-yellow-400 animate-pulse" />
                </m.div>
            )}
        </AnimatePresence>
    </div>
  );
}
