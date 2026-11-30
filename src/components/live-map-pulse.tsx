"use client";

import React, { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { ref, onValue, off, set, serverTimestamp } from 'firebase/database';
import { truncateCoordinates } from '@/lib/spatial-logic';
import { MapPin, Zap, ShieldCheck, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Frequency Spatial Pulse Node.
 * Synchronizes real-time coordinates to RTDB for TBT optimization.
 * Hardened with Privacy Truncation.
 */
export function LiveMapPulse() {
    const { database, user } = useFirebase();
    const [activeNodes, setActiveNodes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!database || !user) return;

        const pulseRef = ref(database, 'active_spatial_nodes');
        
        // Listen to broad spatial activity
        const unsubscribe = onValue(pulseRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setActiveNodes(Object.values(data));
            }
            setIsLoading(false);
        });

        // Initialize User's Pulse (Truncated for Privacy)
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                const [lat, lng] = truncateCoordinates(pos.coords.latitude, pos.coords.longitude);
                set(ref(database, `active_spatial_nodes/${user.uid}`), {
                    userId: user.uid,
                    lat,
                    lng,
                    timestamp: serverTimestamp(),
                    type: 'member'
                });
            });
        }

        return () => {
            off(pulseRef, 'value', unsubscribe);
        };
    }, [database, user]);

    if (isLoading) return <div className="h-20 flex items-center justify-center opacity-20"><Loader2 className="animate-spin h-5 w-5" /></div>;

    return (
        <div className="p-6 rounded-[2.5rem] bg-indigo-950 text-white shadow-2xl relative overflow-hidden group border-4 border-white/5">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                <MapPin className="h-24 w-24" />
            </div>
            
            <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                        <Zap className="h-6 w-6 animate-pulse" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black italic uppercase tracking-tighter leading-none">Ecosystem Pulse</h3>
                        <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mt-1">Live Spatial Sync</p>
                    </div>
                </div>

                <div className="flex items-center gap-6 pt-2">
                    <div className="text-center">
                        <p className="text-[8px] font-black uppercase opacity-40">Active Nodes</p>
                        <p className="text-2xl font-black italic">{activeNodes.length}</p>
                    </div>
                    <div className="h-8 w-px bg-white/10" />
                    <div className="flex-1">
                        <p className="text-[10px] font-medium italic text-white/60">
                            "Real-time coordinate synchronization active. Precision truncated to 110m for privacy."
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 opacity-30 pt-2">
                    <ShieldCheck className="h-3 w-3 text-green-400" />
                    <span className="text-[8px] font-black uppercase tracking-[0.3em]">Secure GIS Engine V1.0</span>
                </div>
            </div>
        </div>
    );
}
