'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Trash2, 
    Database, 
    History, 
    ShieldAlert, 
    CheckCircle2, 
    Loader2, 
    Zap,
    AlertTriangle,
    HardDrive,
    Info,
    RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Ecosystem Maintenance Hub.
 * Provides transparent control over local device storage and archival nodes.
 */
export default function MaintenanceHub() {
    const router = useRouter();
    const { toast } = useToast();
    const [isPurging, setIsPurging] = useState<string | null>(null);
    const [storageStats, setStorageStats] = useState({
        totalKeys: 0,
        estimatedSize: 'Calculating...'
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        
        const updateStats = () => {
            const keys = Object.keys(localStorage);
            let totalLength = 0;
            keys.forEach(k => totalLength += localStorage.getItem(k)?.length || 0);
            
            setStorageStats({
                totalKeys: keys.length,
                estimatedSize: `${(totalLength / 1024).toFixed(1)} KB`
            });
        };

        updateStats();
    }, []);

    const purgeNode = async (key: string, label: string) => {
        setIsPurging(key);
        audioManager.vibrate(20);
        
        setTimeout(() => {
            if (key === 'ALL') {
                localStorage.clear();
                sessionStorage.clear();
                document.cookie.split(";").forEach((c) => {
                    document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
                });
            } else {
                localStorage.removeItem(key);
            }
            
            toast({ title: `${label} Purged ✨`, description: "Archival node has been reset." });
            setIsPurging(null);
            if (key === 'ALL') setTimeout(() => window.location.reload(), 1000);
        }, 800);
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full h-10 w-10">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">Storage Hub</h1>
                    <p className="text-sm text-muted-foreground font-medium">Manage ecosystem data footprints.</p>
                </div>
            </header>

            {/* Storage Pulse Node */}
            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-indigo-950 text-white overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                    <HardDrive className="h-32 w-32" />
                </div>
                <CardContent className="p-10 flex flex-col sm:flex-row items-center justify-between gap-8 relative z-10">
                    <div className="text-center sm:text-left space-y-1">
                        <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest leading-none">Local Data Load</p>
                        <p className="text-5xl font-black italic tracking-tighter">{storageStats.estimatedSize}</p>
                        <p className="text-[10px] font-bold text-indigo-300/40 uppercase tracking-widest">{storageStats.totalKeys} Active Archival Nodes</p>
                    </div>
                    <Button variant="secondary" className="rounded-xl h-12 px-8 font-black uppercase italic tracking-widest gap-2" onClick={() => window.location.reload()}>
                        <RefreshCw className="h-4 w-4" /> Sync Signal
                    </Button>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 flex items-center gap-2">
                    <Database className="h-3 w-3" /> Archival Nodes
                </h3>
                
                <div className="grid gap-3">
                    <MaintenanceAction 
                        label="User Preferences" 
                        desc="Theme nodes, audio settings, and interaction vibes." 
                        onPurge={() => purgeNode('gameSettings', 'Preferences')} 
                        isPurging={isPurging === 'gameSettings'}
                    />
                    <MaintenanceAction 
                        label="Search Archives" 
                        desc="Clear your local fuzzy search index and history." 
                        onPurge={() => purgeNode('jefis-v1-market-cache', 'Search Cache')} 
                        isPurging={isPurging === 'jefis-v1-market-cache'}
                    />
                    <MaintenanceAction 
                        label="Identity Vault" 
                        desc="Cached bio suggestions and drafted social posts." 
                        onPurge={() => purgeNode('jefis-ai-vault', 'Vault')} 
                        isPurging={isPurging === 'jefis-ai-vault'}
                    />
                </div>
            </div>

            <section className="space-y-6 pt-6 border-t border-dashed">
                <div className="p-6 rounded-[2.5rem] bg-amber-50 border-2 border-amber-200 flex items-start gap-4">
                    <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-1" />
                    <div className="space-y-1">
                        <h4 className="font-black italic uppercase tracking-tighter text-amber-900">Nuclear Reset Protocol</h4>
                        <p className="text-xs font-bold text-amber-800/70 leading-relaxed uppercase">
                            Executing this will clear ALL local storage, cookies, and session states. Your account remains safe on the Jefis cloud, but your local hardware node will reset.
                        </p>
                    </div>
                </div>

                <Button 
                    variant="destructive" 
                    className="w-full h-16 rounded-[2rem] font-black italic uppercase tracking-widest shadow-xl gap-3 transition-all active:scale-95" 
                    onClick={() => {
                        if (confirm("🚨 EXECUTE NUCLEAR RESET? This will clear everything and reload the app.")) {
                            purgeNode('ALL', 'Full Ecosystem');
                        }
                    }}
                    disabled={!!isPurging}
                >
                    {isPurging === 'ALL' ? <Loader2 className="animate-spin" /> : <Trash2 className="h-5 w-5" />}
                    Execute Nuclear Purge
                </Button>
            </section>

            <footer className="text-center space-y-4 opacity-30">
                <div className="flex items-center justify-center gap-2">
                    <ShieldCheck className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-[0.4em]">Protocol V2.5 Maintenance Node</span>
                </div>
            </footer>
        </div>
    );
}

function MaintenanceAction({ label, desc, onPurge, isPurging }: { label: string, desc: string, onPurge: () => void, isPurging: boolean }) {
    return (
        <Card className="rounded-2xl border border-muted transition-all hover:bg-muted/5 group">
            <CardContent className="p-6 flex items-center justify-between gap-6">
                <div className="space-y-1 flex-1 min-w-0">
                    <p className="font-black italic uppercase tracking-tighter text-lg leading-none">{label}</p>
                    <p className="text-[10px] font-medium text-muted-foreground italic leading-relaxed truncate">"{desc}"</p>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-red-500 hover:bg-red-50" onClick={onPurge} disabled={isPurging}>
                    {isPurging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </Button>
            </CardContent>
        </Card>
    )
}
