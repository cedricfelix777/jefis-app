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
  Database,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RelativeTime } from '@/components/relative-time';
import { Button } from '@/components/ui/button';
import { runSampleSeeder } from '@/lib/seedSampleData';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Admin Overview Stats & Developer Utilities.
 */
export default function AdminOverview() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  // Basic counters for the dashboard
  const { data: users } = useCollection(collection(firestore!, 'users'));
  const { data: listings } = useCollection(collection(firestore!, 'listings'));
  const { data: reports } = useCollection(collection(firestore!, 'reports'));
  const { data: chatrooms } = useCollection(collection(firestore!, 'chatrooms'));

  const stats = useMemo(() => [
    { label: 'Total Members', value: users?.length || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Unified Listings', value: listings?.length || 0, icon: ShoppingBag, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Topics', value: chatrooms?.length || 0, icon: MessageSquare, color: 'text-primary', bg: 'bg-primary/5' },
    { label: 'Pending Reports', value: reports?.filter(r => r.status === 'pending').length || 0, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
  ], [users, listings, chatrooms, reports]);

  const handleSeedData = async () => {
    if (!firestore || !user) return;
    setIsSeeding(true);
    audioManager.vibrate(50);
    
    try {
        const success = await runSampleSeeder(firestore, user.uid);
        if (success) {
            toast({ title: "Seeding Complete ✨", description: "10 sample nodes deployed to the ecosystem." });
        } else {
            throw new Error();
        }
    } catch (e) {
        toast({ variant: 'destructive', title: "Seeding Failed" });
    } finally {
        setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Overview</h1>
          <p className="text-muted-foreground font-medium">Ecosystem pulse and unified health metrics.</p>
        </div>
        <Card className="bg-primary/5 border-dashed border-2 border-primary/20 p-4 rounded-3xl flex items-center gap-6">
            <div className="text-right">
                <p className="text-[10px] font-black uppercase text-primary tracking-widest">Test Node Control</p>
                <p className="text-[9px] text-muted-foreground font-medium italic mt-0.5">Deploy 10 verified sample nodes.</p>
            </div>
            <Button 
                onClick={handleSeedData} 
                disabled={isSeeding}
                className="rounded-xl h-11 px-6 font-black uppercase italic tracking-widest shadow-xl transition-all active:scale-95"
            >
                {isSeeding ? <Loader2 className="animate-spin mr-2" /> : <Zap className="mr-2 h-4 w-4" />}
                Seed Test Data
            </Button>
        </Card>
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
              <p className="text-4xl font-black italic tracking-tighter mb-1">{stat.value.toLocaleString()}</p>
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
                      <p className="font-bold text-sm">New {report.reason.replace('_', ' ')} reported</p>
                      <p className="text-[10px] uppercase font-black opacity-30 tracking-widest">Type: {report.reportedContentType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-muted-foreground">
                      <RelativeTime date={report.timestamp?.toDate ? report.timestamp.toDate() : new Date()} />
                    </p>
                    <ArrowUpRight className="h-4 w-4 ml-auto mt-1 opacity-20" />
                  </div>
                </div>
              ))}
              {(!reports || reports.length === 0) && (
                <div className="py-20 text-center opacity-30 italic text-sm">No recent activity detected.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-slate-900 text-white overflow-hidden flex flex-col justify-center text-center p-8 space-y-6">
           <Clock className="h-12 w-12 mx-auto text-primary animate-pulse" />
           <div>
             <h3 className="text-2xl font-black italic uppercase tracking-tighter">System Health</h3>
             <p className="text-xs text-white/40 font-bold uppercase tracking-widest mt-1">Unified Data Stream: 100%</p>
           </div>
           <div className="grid gap-2">
             <HealthMetric label="Listings Registry" status="Unified" color="text-green-400" />
             <HealthMetric label="RTDB Socket" status="Active" color="text-green-400" />
             <HealthMetric label="Media Engine" status="Optimized" color="text-green-400" />
           </div>
        </Card>
      </div>
    </div>
  );
}

function HealthMetric({ label, status, color }: any) {
  return (
    <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
      <span className="text-[9px] font-black uppercase tracking-widest opacity-60">{label}</span>
      <span className={cn("text-[9px] font-black uppercase tracking-widest", color)}>{status}</span>
    </div>
  )
}
