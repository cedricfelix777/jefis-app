'use client';

import React, { useMemo, useState } from 'react';
import { useCollection, useFirebase } from '@/firebase';
import { collection, query, limit, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Users, 
  ShoppingBag, 
  MessageSquare, 
  ShieldAlert, 
  TrendingUp,
  Activity,
  ArrowUpRight,
  Clock,
  Zap,
  Loader2,
  Sparkles,
  Database,
  Smartphone
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RelativeTime } from '@/components/relative-time';
import { Button } from '@/components/ui/button';
import { seedJefisSandboxDatabase } from '@/lib/seedJefisSandbox';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Admin Overview Dashboard.
 * Integrated with High-Fidelity Sandbox Seeder and Mobilization Nodes.
 */
export default function AdminOverview() {
  const { firestore, user } = useFirebase() || {};
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  // Basic counters for the dashboard
  const { data: users } = useCollection(firestore ? collection(firestore, 'users') : null);
  const { data: listings } = useCollection(firestore ? collection(firestore, 'marketplace_items') : null);
  const { data: reports } = useCollection(firestore ? collection(firestore, 'reports') : null);
  
  const stats = useMemo(() => [
    { label: 'Total Members', value: users?.length || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Market Nodes', value: listings?.length || 0, icon: ShoppingBag, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Signal Hubs', value: 0, icon: MessageSquare, color: 'text-primary', bg: 'bg-primary/5' },
    { label: 'Pending Audit', value: reports?.filter(r => r.status === 'pending').length || 0, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
  ], [users, listings, reports]);

  const handleSyncBlueprint = async () => {
    if (!firestore || !user) {
        toast({ variant: 'destructive', title: "Identity Required", description: "Sign in to deploy sandbox data." });
        return;
    }
    setIsSeeding(true);
    audioManager.vibrate(50);
    
    try {
        await seedJefisSandboxDatabase(firestore, user.uid);
        toast({ 
            title: "Blueprint Synchronized! 🌿✨", 
            description: "15 professional records established across the ecosystem." 
        });
    } catch (e) {
        console.error(e);
        toast({ variant: 'destructive', title: "Deployment Failure" });
    } finally {
        setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Command Center</h1>
          <p className="text-muted-foreground font-medium italic">Ecosystem pulse and administrative control node.</p>
        </div>
        
        <div className="flex gap-4">
            <Card className="bg-indigo-600 text-white p-4 rounded-3xl flex items-center gap-6 shadow-xl border-none">
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-indigo-200 tracking-widest leading-none">Sandbox Node</p>
                    <p className="text-[9px] font-medium italic mt-1">Deploy 2026 Staging Blueprint</p>
                </div>
                <Button 
                    onClick={handleSyncBlueprint} 
                    disabled={isSeeding}
                    className="rounded-xl h-11 px-6 font-black uppercase italic tracking-widest shadow-lg bg-white text-indigo-600 hover:bg-white/90 transition-all active:scale-95 gap-2"
                >
                    {isSeeding ? <Loader2 className="animate-spin h-4 w-4" /> : <><Sparkles className="h-4 w-4" /> Sync Blueprint</>}
                </Button>
            </Card>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="rounded-[2rem] border-none shadow-xl overflow-hidden group">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg, stat.color)}>
                  <stat.icon className="h-7 w-7" />
                </div>
                <div className="bg-muted px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Live
                </div>
              </div>
              <p className="text-4xl font-black italic tracking-tighter mb-1 leading-none">{stat.value.toLocaleString()}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
          <CardHeader className="bg-primary/5 p-8 border-b">
            <CardTitle className="flex items-center gap-3 text-xl font-black italic uppercase tracking-tighter">
              <Activity className="h-5 w-5 text-primary" />
              Real-time Activity Feed
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {reports?.slice(0, 5).map((report: any) => (
                <div key={report.id} className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                      <ShieldAlert className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Violation Reported: {report.reason?.replace('_', ' ')}</p>
                      <p className="text-[10px] uppercase font-black opacity-30 tracking-widest">Target: {report.reportedContentType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-muted-foreground">
                      <RelativeTime date={report.timestamp} />
                    </p>
                    <ArrowUpRight className="h-4 w-4 ml-auto mt-1 opacity-20" />
                  </div>
                </div>
              ))}
              {(!reports || reports.length === 0) && (
                <div className="py-20 text-center opacity-30 italic text-sm">No recent signals detected.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-slate-900 text-white overflow-hidden flex flex-col justify-center text-center p-8 space-y-6">
               <Clock className="h-12 w-12 mx-auto text-primary animate-pulse" />
               <div>
                 <h3 className="text-2xl font-black italic uppercase tracking-tighter">System Health</h3>
                 <p className="text-xs text-white/40 font-bold uppercase tracking-widest mt-1">Ecosystem Nodes: Synchronized</p>
               </div>
               <div className="grid gap-2">
                 <HealthItem label="Listing Index" status="Stable" />
                 <HealthItem label="RTDB Socket" status="Pulse Active" />
                 <HealthItem label="Mobilization" status="Capacitor Ready" />
               </div>
            </Card>

            <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/20 p-8 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <Smartphone className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-black italic uppercase tracking-tighter">Native Build Node</p>
                </div>
                <p className="text-[10px] font-medium italic text-muted-foreground leading-relaxed">
                    "Android hardware permissions are configured in the manifest for Camera, Audio, and Location synchronization."
                </p>
            </Card>
        </div>
      </div>
    </div>
  );
}

function HealthItem({ label, status }: { label: string, status: string }) {
    return (
        <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">{label}</span>
            <span className="text-[9px] font-black uppercase tracking-widest text-green-400">{status}</span>
        </div>
    );
}
