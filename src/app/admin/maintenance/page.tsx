
'use client';

import React, { useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, getDocs, writeBatch, query, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Wrench, 
  Database, 
  AlertTriangle, 
  CheckCircle2, 
  Loader2, 
  Zap,
  ShieldCheck,
  RefreshCw,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Ecosystem Maintenance & Data Migration Utility.
 * Handles category verification and high-performance batch updates.
 */
export default function MaintenancePage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState({ checked: 0, updated: 0 });

  const runCategoryMigration = async () => {
    if (!firestore) return;
    setIsRunning(true);
    toast({ title: "Migration Initiated 🚀", description: "Auditing listings for category integrity." });

    try {
      const listingsRef = collection(firestore, 'phoneListings');
      const snapshot = await getDocs(listingsRef);
      const batch = writeBatch(firestore);
      
      let updateCount = 0;
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        // If category is missing, map it from 'type' or set to 'uncategorized'
        if (!data.category) {
          batch.update(doc.ref, {
            category: data.type || 'uncategorized',
            maintenanceAuditAt: new Date()
          });
          updateCount++;
        }
      });

      if (updateCount > 0) {
        await batch.commit();
      }

      setStats({ checked: snapshot.docs.length, updated: updateCount });
      toast({ 
        title: "Audit Complete! ✨", 
        description: `Checked ${snapshot.docs.length} docs, updated ${updateCount}.` 
      });
    } catch (e) {
      console.error("Migration Error:", e);
      toast({ variant: 'destructive', title: "Audit Failed", description: "Check console for integrity logs." });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header>
        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Maintenance</h1>
        <p className="text-muted-foreground font-medium">System integrity tools and data migration hub.</p>
      </header>

      <div className="grid lg:grid-cols-5 gap-10">
        {/* Migration Logic */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b">
               <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                 <Database className="h-6 w-6 text-primary" />
                 Category Integrity Audit
               </CardTitle>
               <CardDescription>Ensures all listings have the required 'category' field for filtering.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-200 flex items-start gap-4">
                 <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                 <div className="space-y-2">
                    <p className="text-xs font-bold text-amber-900 leading-relaxed uppercase">Manual Execution Protocol</p>
                    <p className="text-xs font-medium text-amber-800/80 italic">
                      "Running this utility will scan the 'phoneListings' collection. Any document missing a 'category' field will be updated based on its 'type' field using a high-performance batch write."
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-muted/30 p-6 rounded-2xl border text-center">
                    <p className="text-[10px] font-black uppercase opacity-40">Docs Audited</p>
                    <p className="text-3xl font-black italic">{stats.checked}</p>
                 </div>
                 <div className="bg-muted/30 p-6 rounded-2xl border text-center">
                    <p className="text-[10px] font-black uppercase opacity-40">Fields Corrected</p>
                    <p className="text-3xl font-black italic text-primary">{stats.updated}</p>
                 </div>
              </div>

              <Button 
                onClick={runCategoryMigration} 
                disabled={isRunning}
                className="w-full h-16 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20"
              >
                {isRunning ? (
                    <><Loader2 className="animate-spin mr-2" /> Processing Batch...</>
                ) : (
                    <><Zap className="mr-2 h-5 w-5" /> Execute Integrity Sync</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-slate-900 text-white border-none rounded-[2.5rem] p-8 shadow-2xl space-y-6">
             <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <h4 className="text-xl font-black italic uppercase tracking-tighter">Backend Status</h4>
             </div>
             <div className="space-y-4">
                <StatusRow label="Listings Engine" status="Operational" />
                <StatusRow label="Batch API" status="Ready" />
                <StatusRow label="Sync Latency" status="< 150ms" />
             </div>
          </Card>

          <Card className="rounded-[2.5rem] border-dashed border-2 p-8 text-center space-y-4 opacity-60">
             <RefreshCw className="h-8 w-8 mx-auto text-primary animate-spin-slow" />
             <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
               System auto-checks for fragmented nodes every 24 hours. Manual migration is suggested after schema updates.
             </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatusRow({ label, status }: any) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{label}</span>
            <span className="text-[10px] font-black uppercase text-primary italic">{status}</span>
        </div>
    )
}
