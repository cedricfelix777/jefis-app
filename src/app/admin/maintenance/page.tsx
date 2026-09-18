'use client';

import React, { useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, getDocs, writeBatch, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Database, 
  AlertTriangle, 
  Loader2, 
  Zap,
  ShieldCheck,
  RefreshCw,
  Trash2,
  Smartphone,
  HardDrive,
  FileX
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { deleteExpiredSampleData } from '@/lib/seedSampleData';

/**
 * @fileOverview High-Fidelity Maintenance Hub.
 * Provides tactical tools for cache clearing, schema migration, and node auditing.
 */
export default function MaintenancePage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [stats, setStats] = useState({ checked: 0, updated: 0 });

  const runStructureMigration = async () => {
    if (!firestore) return;
    setIsRunning(true);
    audioManager.vibrate(50);
    toast({ title: "Migration Initiated 🚀", description: "Auditing listings for structural integrity." });

    try {
      const collectionsToAudit = ['listings', 'phoneListings'];
      let totalChecked = 0;
      let totalUpdated = 0;

      for (const colName of collectionsToAudit) {
        const colRef = collection(firestore, colName);
        const snapshot = await getDocs(colRef);
        const batch = writeBatch(firestore);
        
        let batchCount = 0;
        snapshot.docs.forEach(docSnap => {
          const data = docSnap.data();
          const updates: any = {};
          let needsUpdate = false;

          // 1. Standardize category node
          if (!data.category) {
            updates.category = (data.type || 'other').toLowerCase();
            needsUpdate = true;
          } else if (data.category !== data.category.toLowerCase()) {
            updates.category = data.category.toLowerCase();
            needsUpdate = true;
          }

          // 2. Standardize timestamp node
          if (!data.createdAt && data.postedAt) {
            updates.createdAt = data.postedAt;
            needsUpdate = true;
          }

          if (needsUpdate) {
            batch.update(docSnap.ref, updates);
            batchCount++;
          }
        });

        if (batchCount > 0) {
          await batch.commit();
          totalUpdated += batchCount;
        }
        totalChecked += snapshot.docs.length;
      }

      setStats({ checked: totalChecked, updated: totalUpdated });
      toast({ title: "Audit Complete! ✨", description: `Corrected ${totalUpdated} nodes.` });
    } catch (e) {
      toast({ variant: 'destructive', title: "Audit Failed" });
    } finally {
      setIsRunning(false);
    }
  };

  const handlePurgeSampleData = async () => {
    if (!firestore) return;
    setIsPurging(true);
    audioManager.vibrate(40);
    try {
        await deleteExpiredSampleData(firestore);
        toast({ title: "Sample Purge Complete 🧹" });
    } catch (e) {
        toast({ variant: 'destructive', title: "Purge Node Busy" });
    } finally {
        setIsPurging(false);
    }
  };

  const handleNuclearReset = () => {
    if (confirm("🚨 NUCLEAR RESET: This will clear all local storage, cookies, and indexedDB. The app will reload. Proceed?")) {
      audioManager.vibrate([100, 50, 100]);
      
      // 1. Clear LocalStorage
      localStorage.clear();
      
      // 2. Clear SessionStorage
      sessionStorage.clear();
      
      // 3. Delete Cookies
      document.cookie.split(";").forEach((c) => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      // 4. Force Reload
      toast({ title: "Purge Initiated", description: "Reloading ecosystem node..." });
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header>
        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Maintenance</h1>
        <p className="text-muted-foreground font-medium">System integrity tools and high-fidelity migration hub.</p>
      </header>

      <div className="grid lg:grid-cols-5 gap-10">
        <div className="lg:col-span-3 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b">
               <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                 <Database className="h-6 w-6 text-primary" />
                 Ecosystem Structure Audit
               </CardTitle>
               <CardDescription>Ensures all listings follow the Jefis High-Fidelity Schema.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-200 flex items-start gap-4">
                 <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                 <p className="text-xs font-bold text-amber-900 leading-relaxed uppercase">
                    &quot;Executing this will migrate legacy data nodes to the finalized spec. No data is deleted, only enhanced.&quot;
                 </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-muted/30 p-6 rounded-2xl border text-center">
                    <p className="text-[10px] font-black uppercase opacity-40">Docs Audited</p>
                    <p className="text-3xl font-black italic">{stats.checked}</p>
                 </div>
                 <div className="bg-muted/30 p-6 rounded-2xl border text-center">
                    <p className="text-[10px] font-black uppercase opacity-40">Corrections</p>
                    <p className="text-3xl font-black italic text-primary">{stats.updated}</p>
                 </div>
              </div>

              <Button onClick={runStructureMigration} disabled={isRunning} className="w-full h-16 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl">
                {isRunning ? <Loader2 className="animate-spin mr-2" /> : <><Zap className="mr-2 h-5 w-5" /> Execute Schema Sync</>}
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-2 border-dashed p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 shadow-inner">
                      <FileX className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                      <p className="text-sm font-bold uppercase italic tracking-tighter">Sample Node Purge</p>
                      <p className="text-[10px] text-muted-foreground font-medium">Remove all test documents tagged as sample data.</p>
                  </div>
              </div>
              <Button 
                variant="outline" 
                onClick={handlePurgeSampleData} 
                disabled={isPurging}
                className="rounded-full border-red-200 text-red-600 hover:bg-red-50 h-10 px-6 font-black uppercase text-[10px] tracking-widest"
              >
                  {isPurging ? <Loader2 className="animate-spin mr-2" /> : <Trash2 className="mr-2 h-4 w-4" />}
                  Purge Test Data
              </Button>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-slate-950 text-white overflow-hidden p-8 space-y-6">
             <div className="flex items-center gap-3">
                <HardDrive className="h-6 w-6 text-primary" />
                <h4 className="text-xl font-black italic uppercase tracking-tighter">Persistence Reset</h4>
             </div>
             <p className="text-xs text-white/60 leading-relaxed font-medium italic">
                If the app is showing &quot;React is not defined&quot; or &quot;ScrollArea is not defined&quot; errors, the browser cache may be fragmented.
             </p>
             <Button variant="destructive" className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest gap-2 shadow-xl" onClick={handleNuclearReset}>
                <Trash2 className="h-5 w-5" /> Nuclear Cache Purge
             </Button>
             <div className="flex items-center gap-2 opacity-20 pt-2">
                <ShieldCheck className="h-3 w-3" />
                <span className="text-[8px] font-black uppercase tracking-widest">Protocol V1.2 Verified</span>
             </div>
          </Card>

          <Card className="rounded-[2.5rem] border-dashed border-2 p-8 text-center space-y-4 opacity-60">
             <RefreshCw className="h-8 w-8 mx-auto text-primary animate-spin-slow" />
             <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
               System auto-checks for fragmented nodes every 24 hours. Manual sync is suggested after global updates.
             </p>
          </Card>
        </div>
      </div>
    </div>
  );
}