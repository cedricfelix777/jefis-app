'use client';

import React, { useMemo, useState } from 'react';
import { useFirebase, useCollection } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ShieldAlert, 
  CheckCircle2, 
  Trash2, 
  ExternalLink, 
  Loader2, 
  User as UserIcon, 
  Clock, 
  Filter, 
  Zap, 
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { RelativeTime } from '@/components/relative-time';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function SafetyDashboard() {
  const { firestore } = useFirebase() || {};
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('pending');

  const reportsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'reports'), 
        orderBy('timestamp', 'desc'),
        limit(100)
    );
  }, [firestore]);

  const { data: reports, isLoading } = useCollection<any>(reportsQuery);

  const filteredReports = useMemo(() => {
    if (!reports) return [];
    return reports.filter(r => r.status === activeTab);
  }, [reports, activeTab]);

  const handleResolve = async (id: string, action: 'reviewed' | 'dismissed' | 'action_taken') => {
    if (!firestore) return;
    try {
      await updateDoc(doc(firestore, 'reports', id), {
        status: action,
        resolvedAt: new Date(),
        resolvedBy: 'System Admin'
      });
      toast({ title: `Audit Success: ${action.replace('_', ' ')} ✨` });
    } catch (e) {
      toast({ variant: 'destructive', title: "Audit Update Failed" });
    }
  };

  const stats = useMemo(() => {
      if (!reports) return { pending: 0, critical: 0, resolved: 0 };
      return {
          pending: reports.filter(r => r.status === 'pending').length,
          critical: reports.filter(r => r.reason === 'fraud_scam' || r.reason === 'illegal_activity').length,
          resolved: reports.filter(r => r.status !== 'pending').length
      };
  }, [reports]);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Safety Dashboard</h1>
          <p className="text-muted-foreground font-medium italic">Ecosystem Integrity Audit & Community Moderation.</p>
        </div>
        <div className="flex gap-3">
           <Badge className="h-10 px-6 rounded-full font-black uppercase bg-red-100 text-red-600 border-red-200">
             {stats.critical} Critical Violations
           </Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard label="Pending Audit" value={stats.pending} icon={<Clock/>} color="text-amber-600" bg="bg-amber-50" />
        <StatCard label="Resolved Cases" value={stats.resolved} icon={<CheckCircle2/>} color="text-green-600" bg="bg-green-50" />
        <StatCard label="Response Pulse" value="98%" icon={<TrendingUp/>} color="text-primary" bg="bg-primary/5" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-[1.5rem] border-none shadow-inner mb-8 max-w-lg">
          <TabsTrigger value="pending" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
            <Clock className="h-3 w-3" /> Queue ({stats.pending})
          </TabsTrigger>
          <TabsTrigger value="reviewed" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
            <ShieldCheck className="h-3 w-3" /> Reviewed
          </TabsTrigger>
          <TabsTrigger value="dismissed" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
            <Trash2 className="h-3 w-3" /> Dismissed
          </TabsTrigger>
        </TabsList>

        <div className="grid gap-6">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary h-12 w-12 opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Syncing Security Logs</p>
            </div>
          ) : (
            <>
              <TabsContent value="pending" className="m-0 space-y-6">
                {filteredReports.map((report) => (
                  <ReportCard key={report.id} report={report} onResolve={handleResolve} activeTab={activeTab} />
                ))}
              </TabsContent>
              <TabsContent value="reviewed" className="m-0 space-y-6">
                {filteredReports.map((report) => (
                  <ReportCard key={report.id} report={report} onResolve={handleResolve} activeTab={activeTab} />
                ))}
              </TabsContent>
              <TabsContent value="dismissed" className="m-0 space-y-6">
                {filteredReports.map((report) => (
                  <ReportCard key={report.id} report={report} onResolve={handleResolve} activeTab={activeTab} />
                ))}
              </TabsContent>
            </>
          )}

          {!isLoading && filteredReports.length === 0 && (
            <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-4 border-dashed">
               <ShieldCheck className="h-20 w-20 mx-auto text-green-500 opacity-10 mb-4 animate-pulse" />
               <h3 className="text-2xl font-black italic uppercase tracking-tighter opacity-30">Queue Operational</h3>
               <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto mt-2 italic">All community flag nodes in the &quot;{activeTab}&quot; segment have been addressed. 🌿</p>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}

function ReportCard({ report, onResolve, activeTab }: { report: any, onResolve: any, activeTab: string }) {
    return (
        <Card className="rounded-[2.5rem] border-none shadow-xl hover:shadow-2xl transition-all overflow-hidden group">
            <div className={cn(
                "h-2 w-full",
                report.reason === 'fraud_scam' ? "bg-red-500" : "bg-primary"
            )} />
            <CardContent className="p-8 grid md:grid-cols-4 gap-8">
                <div className="md:col-span-3 space-y-5">
                    <div className="flex items-center gap-4">
                        <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shadow-inner", report.reason === 'fraud_scam' ? "bg-red-50 text-red-600" : "bg-primary/5 text-primary")}>
                            <ShieldAlert className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none">
                                {report.reason?.replace('_', ' ')}
                            </h3>
                            <p className="text-[10px] uppercase font-black opacity-30 tracking-widest mt-1.5">
                                Violation Node: {report.id.substring(0, 12)}
                            </p>
                        </div>
                    </div>

                    <div className="bg-muted/30 p-6 rounded-[2rem] border-2 border-dashed relative">
                        <p className="text-sm font-medium italic leading-relaxed text-foreground/80">&quot;{report.description}&quot;</p>
                        <Zap className="absolute bottom-4 right-4 h-4 w-4 text-primary opacity-20" />
                    </div>

                    <div className="flex flex-wrap gap-4 text-[10px] font-black uppercase tracking-widest">
                        <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
                            <UserIcon className="h-3 w-3 text-primary" /> Suspect: {report.reportedUserId?.substring(0, 8)}
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
                            <Filter className="h-3 w-3 text-primary" /> Type: {report.reportedContentType}
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
                            <Clock className="h-3 w-3 text-primary" /> Logged <RelativeTime date={report.timestamp} />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3 justify-center border-l border-dashed pl-8">
                    {activeTab === 'pending' ? (
                        <>
                        <Button className="rounded-xl h-14 bg-green-600 hover:bg-green-700 shadow-xl font-black uppercase italic tracking-widest gap-2" onClick={() => onResolve(report.id, 'reviewed')}>
                            <CheckCircle2 className="h-4 w-4" /> Reviewed
                        </Button>
                        <Button variant="outline" className="rounded-xl h-12 font-black uppercase italic tracking-tighter gap-2 border-primary/20 text-primary" onClick={() => onResolve(report.id, 'action_taken')}>
                            Mark Action Taken
                        </Button>
                        <Button variant="ghost" className="rounded-xl h-10 text-[9px] font-black uppercase tracking-widest gap-2 opacity-40 hover:opacity-100" onClick={() => onResolve(report.id, 'dismissed')}>
                            Dismiss Case
                        </Button>
                        </>
                    ) : (
                        <div className="text-center space-y-2">
                            <div className="h-10 w-10 bg-green-500/10 rounded-full flex items-center justify-center text-green-600 mx-auto shadow-inner">
                            <ShieldCheck className="h-5 w-5" />
                            </div>
                            <p className="text-[10px] font-black uppercase text-green-600 tracking-widest">Audit Fulfilled</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

function StatCard({ label, value, icon, color, bg }: any) {
    return (
        <Card className="rounded-[2rem] border-none shadow-lg overflow-hidden group">
            <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                    <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-inner", bg, color)}>
                        {React.cloneElement(icon, { className: "h-7 w-7" })}
                    </div>
                    <div className="bg-muted px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                        <TrendingUp className="h-3 w-3" /> Live Audit
                    </div>
                </div>
                <p className="text-5xl font-black italic tracking-tighter mb-1 leading-none">{value}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{label}</p>
            </CardContent>
        </Card>
    );
}
