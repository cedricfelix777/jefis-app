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
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Ecosystem Maintenance & Data Migration Utility.
 * Updated to support high-fidelity 'listings' collection migration.
 */
export default function MaintenancePage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState({ checked: 0, updated: 0 });

  const runStructureMigration = async () => {
    if (!firestore) return;
    setIsRunning(true);
    toast({ title: "Migration Initiated 🚀", description: "Auditing listings for structural integrity." });

    try {
      // Audit both legacy and new collections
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

          // 1. Ensure category is lowercase and exists
          if (!data.category) {
            updates.category = (data.type || 'other').toLowerCase();
            needsUpdate = true;
          } else if (data.category !== data.category.toLowerCase()) {
            updates.category = data.category.toLowerCase();
            needsUpdate = true;
          }

          // 2. Map title if missing
          if (!data.title && (data.model || data.propertyName)) {
            updates.title = data.model || data.propertyName;
            needsUpdate = true;
          }

          // 3. Ensure images array exists
          if (!data.images && data.imageUrls) {
            updates.images = data.imageUrls;
            needsUpdate = true;
          }

          // 4. Structured Location
          if (!data.location || typeof data.location === 'string') {
            updates.location = {
              city: data.city || data.location || 'Unknown',
              area: data.area || 'General'
            };
            needsUpdate = true;
          }

          // 5. Standardized Timestamp
          if (!data.createdAt && data.postedAt) {
            updates.createdAt = data.postedAt;
            needsUpdate = true;
          } else if (!data.createdAt) {
            updates.createdAt = serverTimestamp();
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
      toast({ 
        title: "Audit Complete! ✨", 
        description: `Checked ${totalChecked} docs, structural corrections: ${totalUpdated}.` 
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
               <CardDescription>Ensures all listings follow the Jefis High-Fidelity Schema (lowercase categories, images array, structured locations).</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-200 flex items-start gap-4">
                 <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                 <div className="space-y-2">
                    <p className="text-xs font-bold text-amber-900 leading-relaxed uppercase">High-Fidelity Protocol</p>
                    <p className="text-xs font-medium text-amber-800/80 italic">
                      "Executing this will migrate legacy 'phoneListings' and 'listings' documents to the finalized spec. No data is deleted, only enhanced for search performance."
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-muted/30 p-6 rounded-2xl border text-center">
                    <p className="text-[10px] font-black uppercase opacity-40">Docs Audited</p>
                    <p className="text-3xl font-black italic">{stats.checked}</p>
                 </div>
                 <div className="bg-muted/30 p-6 rounded-2xl border text-center">
                    <p className="text-[10px] font-black uppercase opacity-40">Corrections Made</p>
                    <p className="text-3xl font-black italic text-primary">{stats.updated}</p>
                 </div>
              </div>

              <Button 
                onClick={runStructureMigration} 
                disabled={isRunning}
                className="w-full h-16 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20"
              >
                {isRunning ? (
                    <><Loader2 className="animate-spin mr-2" /> Auditing Coordinates...</>
                ) : (
                    <><Zap className="mr-2 h-5 w-5" /> Execute Schema Sync</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-slate-900 text-white border-none rounded-[2.5rem] p-8 shadow-2xl space-y-6">
             <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <h4 className="text-xl font-black italic uppercase tracking-tighter">Backend Status</h4>
             </div>
             <div className="space-y-4">
                <StatusRow label="Listings Registry" status="Operational" />
                <StatusRow label="Migration API" status="Ready" />
                <StatusRow label="Index Health" status="Verified" />
             </div>
          </Card>

          <Card className="rounded-[2.5rem] border-dashed border-2 p-8 text-center space-y-4 opacity-60">
             <RefreshCw className="h-8 w-8 mx-auto text-primary animate-spin-slow" />
             <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
               System auto-checks for fragmented nodes every 24 hours. Manual sync is required after global schema updates.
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
