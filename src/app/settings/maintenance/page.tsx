"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Trash2, 
    Database, 
    Loader2, 
    ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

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
            keys.forEach(k => {
                const item = localStorage.getItem(k);
                totalLength += item ? item.length : 0;
            });
            
            setStorageStats({
                totalKeys: keys.length,
                estimatedSize: `${(totalLength / 1024).toFixed(1)} KB`
            });
        };

        updateStats();
    }, [setStorageStats]);

    const purgeNode = async (key: string, label: string) => {
        setIsPurging(key);
        audioManager.vibrate(20);
        
        setTimeout(() => {
            if (key === 'ALL') {
                localStorage.clear();
                sessionStorage.clear();
            } else {
                localStorage.removeItem(key);
            }
            
            toast({ title: `${label} Purged ✨` });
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

            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-indigo-950 text-white overflow-hidden relative group">
                <CardContent className="p-10 flex flex-col sm:flex-row items-center justify-between gap-8 relative z-10">
                    <div className="text-center sm:text-left space-y-1">
                        <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest leading-none">Local Data Load</p>
                        <p className="text-5xl font-black italic tracking-tighter">{storageStats.estimatedSize}</p>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 flex items-center gap-2">
                    <Database className="h-3 w-3" /> Archival Nodes
                </h3>
                
                <div className="grid gap-3">
                    <MaintenanceAction 
                        label="User Preferences" 
                        desc="Theme nodes, audio settings." 
                        onPurge={() => purgeNode('gameSettings', 'Preferences')} 
                        isPurging={isPurging === 'gameSettings'}
                    />
                </div>
            </div>

            <footer className="text-center space-y-4 opacity-30">
                <div className="flex items-center justify-center gap-2">
                    <ShieldCheck className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-[0.4em]">Protocol V2.5 Maintenance Node</span>
                </div>
            </footer>
        </div>
    );
}

function MaintenanceAction({ label, desc, onPurge, isPurging }: any) {
    return (
        <Card className="rounded-2xl border border-muted">
            <CardContent className="p-6 flex items-center justify-between gap-6">
                <div>
                    <p className="font-black italic uppercase text-lg">{label}</p>
                    <p className="text-[10px] text-muted-foreground">{desc}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onPurge} disabled={isPurging}>
                    {isPurging ? <Loader2 className="animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </Button>
            </CardContent>
        </Card>
    )
}
