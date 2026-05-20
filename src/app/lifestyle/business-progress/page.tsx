
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useFirebase, useCollection, useMemoFirebase, useDoc, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, where, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Briefcase, 
  Users, 
  Plus, 
  History, 
  Download, 
  Upload, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  ShieldCheck,
  Settings,
  Loader2,
  Lock,
  Smartphone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CollaborationManager } from '@/components/business-progress/collaboration-manager';
import { DataEntryForm } from '@/components/business-progress/data-entry-form';
import { HistoryTab } from '@/components/business-progress/history-tab';
import { calculateTotals, calculateProgress, exportToPhone } from '@/lib/business-progress-helpers';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function BusinessProgressPage() {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [syncStatus, setSyncStatus] = useState<'synced' | 'pending'>('synced');

  // 1. Fetch User's Business Group
  const groupQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'business_groups'), where('adminId', '==', user.uid));
  }, [user, firestore]);
  
  const { data: groups, isLoading: groupLoading } = useCollection<any>(groupQuery);
  const businessGroup = groups?.[0] || null;

  // 2. Fetch Data Entries
  const entriesRef = useMemoFirebase(() => {
    if (!businessGroup || !firestore) return null;
    return collection(firestore, 'business_groups', businessGroup.id, 'entries');
  }, [businessGroup, firestore]);

  const { data: entries, isLoading: entriesLoading } = useCollection<any>(
    entriesRef ? query(entriesRef, orderBy('timestamp', 'desc')) : null
  );

  const totals = useMemo(() => calculateTotals(entries || []), [entries]);
  const progressPercent = useMemo(() => calculateProgress(totals.income, businessGroup?.targetAmount || 0), [totals.income, businessGroup]);

  // Handle Export
  const handleExport = () => {
    if (!entries) return;
    exportToPhone(entries, `business_data_${Date.now()}`);
    toast({ title: "Data Exported! 📱", description: "JSON archive saved to phone storage." });
  };

  if (groupLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 shadow-inner">
            <Briefcase className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-indigo-600 leading-none">Business Progress</h1>
            <p className="text-sm text-muted-foreground mt-1 font-medium italic">Strategic execution and team collaboration.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={cn(
            "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border",
            syncStatus === 'synced' ? "bg-green-50 text-green-600 border-green-200" : "bg-amber-50 text-amber-600 border-amber-200"
          )}>
            <Smartphone className="h-3.5 w-3.5" /> {syncStatus === 'synced' ? 'System Synced' : 'Sync Pending'}
          </div>
          <Button variant="outline" size="icon" className="rounded-full" onClick={handleExport}><Download className="h-4 w-4" /></Button>
        </div>
      </header>

      {!businessGroup ? (
        <CreateGroupForm userId={user?.uid || ''} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard label="Total Inflow" value={totals.income} icon={<TrendingUp />} color="text-green-600" />
            <StatCard label="Total Outflow" value={totals.expenses} icon={<TrendingDown />} color="text-red-600" />
            <StatCard label="Net Balance" value={totals.net} icon={<Zap />} color="text-indigo-600" />
            <Card className="rounded-[2rem] border-none shadow-lg bg-indigo-950 text-white p-6">
               <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Goal Progress</p>
               <div className="flex justify-between items-end mb-2">
                 <span className="text-2xl font-black italic tracking-tighter">{progressPercent}%</span>
                 <span className="text-[9px] font-bold opacity-40 uppercase">Target: {businessGroup.targetAmount.toLocaleString()}</span>
               </div>
               <Progress value={progressPercent} className="h-1.5 bg-white/10" />
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex h-14 bg-muted/50 p-1 rounded-2xl border-none shadow-inner mb-8 max-w-xl">
              <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Overview</TabsTrigger>
              <TabsTrigger value="collaboration" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Team</TabsTrigger>
              <TabsTrigger value="history" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">History</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-10">
               <div className="grid lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-7">
                     <DataEntryForm groupId={businessGroup.id} onSync={() => setSyncStatus('pending')} />
                  </div>
                  <div className="lg:col-span-5">
                     <Card className="rounded-[2.5rem] border-none shadow-2xl bg-indigo-50/30 p-8 space-y-6">
                        <div className="flex items-center gap-3">
                           <Lock className="h-6 w-6 text-indigo-600" />
                           <h4 className="text-xl font-black italic uppercase tracking-tighter">Privacy Protocol</h4>
                        </div>
                        <p className="text-sm text-indigo-900/60 leading-relaxed font-medium italic">
                           "All business data is manually verified and encrypted. Solo mode is currently {businessGroup.soloMode ? 'ON' : 'OFF'}."
                        </p>
                        <div className="pt-4 border-t border-indigo-200/50">
                           <div className="flex items-center justify-between py-2">
                              <span className="text-[10px] font-bold uppercase opacity-60">Admin Node</span>
                              <span className="text-[10px] font-black uppercase text-indigo-600">Active</span>
                           </div>
                           <div className="flex items-center justify-between py-2">
                              <span className="text-[10px] font-bold uppercase opacity-60">Auto-Backup</span>
                              <span className="text-[10px] font-black uppercase text-indigo-600">Enabled</span>
                           </div>
                        </div>
                     </Card>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="collaboration">
              <CollaborationManager group={businessGroup} />
            </TabsContent>

            <TabsContent value="history">
              <HistoryTab entries={entries || []} groupId={businessGroup.id} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color }: any) {
  return (
    <Card className="rounded-[2rem] border-none shadow-lg overflow-hidden group">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={cn("h-10 w-10 rounded-xl bg-muted flex items-center justify-center", color)}>
            {React.cloneElement(icon, { className: "h-5 w-5" })}
          </div>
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
      toast({ title: "Business Node Created! ✨" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Creation Failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto rounded-[3rem] p-10 border-dashed border-4">
      <CardHeader className="text-center p-0 mb-8">
        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Initialize Business</CardTitle>
        <CardDescription>Establish your first strategic workspace node.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase ml-1">Entity Name</Label>
          <Input name="name" required placeholder="e.g. Arusha Exports" className="rounded-2xl h-12" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase ml-1">Financial Target (TZS)</Label>
          <Input name="target" type="number" required placeholder="0.00" className="rounded-2xl h-12" />
        </div>
        <Button className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : "Deploy Business Node"}
        </Button>
      </form>
    </Card>
  );
}
