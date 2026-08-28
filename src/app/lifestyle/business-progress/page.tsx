'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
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
 * @fileOverview High-Fidelity Business Progress Suite.
 * Implementation of Spec 16: Operations Node with real-time sync.
 */
export default function BusinessProgressPage() {
  const { user, firestore } = useFirebase() || {};
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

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

  if (groupLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 shadow-inner">
            <Briefcase className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-indigo-600 leading-none">Operations Node</h1>
            <p className="text-sm text-muted-foreground mt-1 font-medium italic">Strategic Commerce Tracking.</p>
          </div>
        </div>
      </header>

      {!businessGroup ? (
        <CreateGroupForm userId={user?.uid || ''} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard label="Inflow" value={totals.income} icon={<TrendingUp />} color="text-green-600" />
            <StatCard label="Outflow" value={totals.expenses} icon={<TrendingDown />} color="text-red-600" />
            <StatCard label="Net Operations" value={totals.net} icon={<Zap />} color="text-indigo-600" />
            <Card className="rounded-[2.2rem] bg-indigo-950 text-white p-6 relative overflow-hidden">
               <p className="text-[10px] font-black uppercase opacity-60 mb-2">Milestone</p>
               <div className="flex justify-between items-end mb-2">
                 <span className="text-3xl font-black italic tracking-tighter">{progressPercent}%</span>
                 <span className="text-[8px] opacity-40">GOAL: {businessGroup.targetAmount.toLocaleString()}</span>
               </div>
               <Progress value={progressPercent} className="h-1 bg-white/10" />
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex h-14 bg-muted/50 p-1 rounded-2xl border-none shadow-inner mb-8 max-w-2xl overflow-x-auto scrollbar-hide">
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
                <Users className="h-3.5 w-3.5" /> Team
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="m-0">
              <DataEntryForm groupId={businessGroup.id} onSync={() => {}} />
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
          </Tabs>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color }: any) {
  return (
    <Card className="rounded-[2.2rem] border-none shadow-lg group">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={cn("h-11 w-11 rounded-xl bg-muted flex items-center justify-center shadow-inner", color)}>
            {React.cloneElement(icon, { className: "h-6 w-6" })}
          </div>
          <ShieldCheck className="h-4 w-4 opacity-5" />
        </div>
        <p className="text-[10px] font-black uppercase text-muted-foreground opacity-60 mb-1">{label}</p>
        <p className="text-2xl font-black italic tracking-tighter truncate">TZS {value.toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}

function CreateGroupForm({ userId }: { userId: string }) {
  const { firestore } = useFirebase() || {};
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId || !firestore) return;
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      const groupData = {
        adminId: userId,
        businessName: formData.get('name'),
        targetAmount: Number(formData.get('target')),
        teamMembers: [],
        createdAt: serverTimestamp()
      };
      await setDoc(doc(collection(firestore, 'business_groups')), groupData);
      toast({ title: "Workspace Deployed ✨" });
    } catch (e) { toast({ variant: 'destructive', title: "Deployment Failed" }); }
    finally { setLoading(false); }
  };

  return (
    <Card className="max-w-md mx-auto rounded-[3rem] p-10 bg-card/50 shadow-2xl">
      <CardHeader className="text-center p-0 mb-8">
        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Initialize Ops</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase ml-1 opacity-60">Trading Entity Name</Label>
          <Input name="name" required placeholder="e.g. Skyline Logistics" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase ml-1 opacity-60">Revenue Target (TZS)</Label>
          <Input name="target" type="number" required placeholder="0.00" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold" />
        </div>
        <Button className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-indigo-600 text-white shadow-xl" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : "Deploy Business Node"}
        </Button>
      </form>
    </Card>
  );
}
