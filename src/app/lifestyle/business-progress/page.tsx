
'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Briefcase, 
  Plus, 
  History, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  ShieldCheck,
  Loader2,
  Lock,
  Smartphone,
  Info,
  Package,
  BarChart3,
  Printer,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CollaborationManager } from '@/components/business-progress/collaboration-manager';
import { DataEntryForm } from '@/components/business-progress/data-entry-form';
import { HistoryTab } from '@/components/business-progress/history-tab';
import { InventorySection } from '@/components/business-progress/inventory-section';
import { InsightsSection } from '@/components/business-progress/insights-section';
import { calculateTotals, calculateProgress, exportToPhone } from '@/lib/business-progress-helpers';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Jefis Strategic Operations Center.
 * Optimized for high-precision manual business management.
 * Features: Ledger, Inventory, Deterministic Insights, and Professional Reporting.
 */

export default function BusinessProgressPage() {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [syncStatus, setSyncStatus] = useState<'synced' | 'pending'>('synced');

  const groupQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'business_groups'), where('adminId', '==', user.uid));
  }, [user, firestore]);
  
  const { data: groups, isLoading: groupLoading } = useCollection<any>(groupQuery);
  const businessGroup = groups?.[0] || null;

  const entriesRef = useMemoFirebase(() => {
    if (!businessGroup || !firestore) return null;
    return collection(firestore, 'business_groups', businessGroup.id, 'entries');
  }, [businessGroup, firestore]);

  const { data: entries, isLoading: entriesLoading } = useCollection<any>(
    entriesRef ? query(entriesRef, orderBy('timestamp', 'desc')) : null
  );

  const totals = useMemo(() => calculateTotals(entries || []), [entries]);
  const progressPercent = useMemo(() => calculateProgress(totals.income, businessGroup?.targetAmount || 0), [totals.income, businessGroup]);

  const handlePrint = () => {
    window.print();
    toast({ title: "Print Protocol Initiated", description: "Generating professional statement..." });
  };

  const handleExport = () => {
    if (!entries) return;
    exportToPhone(entries, `jefis_business_archive_${Date.now()}`);
    toast({ title: "Archive Exported! 📱", description: "Strategic records saved to local phone storage." });
  };

  if (groupLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-12 w-12 opacity-20" /></div>;

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500 print:p-0 print:m-0 print:max-w-none">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:hidden">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 shadow-inner">
            <Briefcase className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-indigo-600 leading-none">Operations Node</h1>
            <p className="text-sm text-muted-foreground mt-1 font-medium italic">Strategic Commerce & Asset Tracking.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={cn(
            "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border",
            syncStatus === 'synced' ? "bg-green-50 text-green-600 border-green-200" : "bg-amber-50 text-amber-600 border-amber-200"
          )}>
            <Smartphone className="h-3.5 w-3.5" /> {syncStatus === 'synced' ? 'System Synced' : 'Sync Pending'}
          </div>
          <Button variant="outline" size="icon" className="rounded-full h-11 w-11 border-indigo-200 text-indigo-600" onClick={handlePrint} title="Print Statement"><Printer className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" className="rounded-full h-11 w-11 border-indigo-200 text-indigo-600" onClick={handleExport} title="Download JSON Archive"><Download className="h-4 w-4" /></Button>
        </div>
      </header>

      {/* Very Brief User Guide - Hidden on Print */}
      <Card className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2rem] print:hidden">
        <CardContent className="p-6 flex items-start gap-4">
            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm shrink-0">
                <Info className="h-5 w-5 text-primary" />
            </div>
            <div>
                <p className="text-sm font-black uppercase tracking-tighter text-primary">Operations Protocol</p>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">
                    Manage your commercial lifecycle. Track inventory assets, audit daily income/outflow, and analyze business health metrics through deterministic logic. 🌿
                </p>
            </div>
        </CardContent>
      </Card>

      {!businessGroup ? (
        <CreateGroupForm userId={user?.uid || ''} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard label="Total Inflow" value={totals.income} icon={<TrendingUp />} color="text-green-600" />
            <StatCard label="Total Outflow" value={totals.expenses} icon={<TrendingDown />} color="text-red-600" />
            <StatCard label="Net Operations" value={totals.net} icon={<Zap />} color="text-indigo-600" />
            <Card className="rounded-[2.2rem] border-none shadow-lg bg-indigo-950 text-white p-6 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-16 w-16" /></div>
               <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Milestone Progress</p>
               <div className="flex justify-between items-end mb-2 relative z-10">
                 <span className="text-3xl font-black italic tracking-tighter">{progressPercent}%</span>
                 <span className="text-[9px] font-bold opacity-40 uppercase">Goal: {businessGroup.targetAmount.toLocaleString()}</span>
               </div>
               <Progress value={progressPercent} className="h-2 bg-white/10" />
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex h-14 bg-muted/50 p-1 rounded-2xl border-none shadow-inner mb-8 max-w-2xl overflow-x-auto scrollbar-hide print:hidden">
              <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 min-w-[120px]">
                <FileText className="h-3.5 w-3.5" /> Ledger
              </TabsTrigger>
              <TabsTrigger value="inventory" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 min-w-[120px]">
                <Package className="h-3.5 w-3.5" /> Inventory
              </TabsTrigger>
              <TabsTrigger value="insights" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 min-w-[120px]">
                <BarChart3 className="h-3.5 w-3.5" /> Insights
              </TabsTrigger>
              <TabsTrigger value="collaboration" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 min-w-[120px]">
                <Users className="h-3.5 w-3.5" /> Team Sync
              </TabsTrigger>
              <TabsTrigger value="history" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 min-w-[120px]">
                <History className="h-3.5 w-3.5" /> Event Log
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-10 m-0">
               <div className="grid lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-7">
                     <DataEntryForm groupId={businessGroup.id} onSync={() => setSyncStatus('pending')} />
                  </div>
                  <div className="lg:col-span-5">
                     <Card className="rounded-[2.5rem] border-none shadow-2xl bg-indigo-50/30 p-8 space-y-6">
                        <div className="flex items-center gap-3">
                           <Lock className="h-6 w-6 text-indigo-600" />
                           <h4 className="text-xl font-black italic uppercase tracking-tighter">Node Protocol</h4>
                        </div>
                        <p className="text-sm text-indigo-900/60 leading-relaxed font-medium italic">
                           "Every operation logged is archived with a cryptographic hash link to your member ID. Integrity is maintained through deterministic validation."
                        </p>
                        <div className="pt-4 border-t border-indigo-200/50 space-y-3">
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase opacity-60">Auth Level</span>
                              <span className="text-[10px] font-black uppercase text-indigo-600">Admin</span>
                           </div>
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase opacity-60">Data Redundancy</span>
                              <span className="text-[10px] font-black uppercase text-indigo-600">Cloud + Local</span>
                           </div>
                        </div>
                     </Card>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="inventory" className="m-0">
              <InventorySection groupId={businessGroup.id} />
            </TabsContent>

            <TabsContent value="insights" className="m-0">
              <InsightsSection entries={entries || []} />
            </TabsContent>

            <TabsContent value="collaboration" className="m-0">
              <CollaborationManager group={businessGroup} />
            </TabsContent>

            <TabsContent value="history" className="m-0">
              <HistoryTab entries={entries || []} groupId={businessGroup.id} />
            </TabsContent>
          </Tabs>
        </>
      )}

      {/* Hidden print footer for professional statements */}
      <footer className="hidden print:block border-t pt-8 mt-12 text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] opacity-40">Verified Business Operations Node Statement</p>
          <p className="text-[10px] italic text-muted-foreground mt-1">Generated via Jefis Digital Lifestyle Ecosystem • {new Date().toLocaleDateString()}</p>
      </footer>
    </div>
  );
}

function StatCard({ label, value, icon, color }: any) {
  return (
    <Card className="rounded-[2.2rem] border-none shadow-lg overflow-hidden group">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={cn("h-11 w-11 rounded-xl bg-muted flex items-center justify-center transition-all group-hover:scale-110 shadow-inner", color)}>
            {React.cloneElement(icon, { className: "h-6 w-6" })}
          </div>
          <ShieldCheck className="h-4 w-4 opacity-5" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 mb-1">{label}</p>
        <p className="text-2xl font-black italic tracking-tighter truncate">TZS {value.toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}

function CreateGroupForm({ userId }: { userId: string }) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId) return;
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const groupData = {
        adminId: userId,
        businessName: formData.get('name'),
        targetAmount: Number(formData.get('target')),
        teamMembers: [],
        inviteCodes: [],
        soloMode: true,
        createdAt: serverTimestamp()
      };
      await setDoc(doc(collection(firestore!, 'business_groups')), groupData);
      toast({ title: "Strategic Workspace Deployed ✨" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Deployment Failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto rounded-[3.5rem] p-12 border-dashed border-4 border-muted/50 bg-card/50">
      <CardHeader className="text-center p-0 mb-10">
        <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
            <Briefcase className="h-8 w-8" />
        </div>
        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Initialize Operations</CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest">Establish your commercial operational node.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase ml-1 opacity-60">Trading Entity Name</Label>
          <Input name="name" required placeholder="e.g. Skyline Logistics" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase ml-1 opacity-60">Operational Milestone (TZS)</Label>
          <Input name="target" type="number" required placeholder="0.00" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
        </div>
        <Button className="w-full h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-2xl transition-all active:scale-95" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : "Deploy Operations Node"}
        </Button>
      </form>
    </Card>
  );
}
