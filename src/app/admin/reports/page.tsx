'use client';

import React, { useMemo, useState } from 'react';
import { useFirebase, useCollection } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ShieldAlert, 
  CheckCircle2, 
  Trash2, 
  ExternalLink, 
  Loader2, 
  AlertCircle,
  Flag,
  User as UserIcon,
  Clock,
  Filter
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { RelativeTime } from '@/components/relative-time';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * @fileOverview Moderation queue for handling reported content.
 */
export default function ReportsHubPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('pending');

  const reportsQuery = query(collection(firestore!, 'reports'), orderBy('timestamp', 'desc'));
  const { data: reports, isLoading } = useCollection<any>(reportsQuery);

  const filteredReports = useMemo(() => {
    if (!reports) return [];
    return reports.filter(r => r.status === activeTab);
  }, [reports, activeTab]);

  const handleResolve = async (id: string, action: 'resolved' | 'dismissed') => {
    if (!firestore) return;
    try {
      await updateDoc(doc(firestore, 'reports', id), {
        status: action,
        resolvedAt: new Date(),
        resolvedBy: 'Admin'
      });
      toast({ title: `Report ${action === 'resolved' ? 'Closed' : 'Dismissed'} ✨` });
    } catch (e) {
      toast({ variant: 'destructive', title: "Update Failed" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(firestore!, 'reports', id));
      toast({ title: "Entry Deleted" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Action Failed" });
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Moderation Queue</h1>
          <p className="text-muted-foreground font-medium">Review and resolve reported community violations.</p>
        </div>
        <div className="flex gap-2">
           <Badge variant="outline" className="h-8 px-4 font-black uppercase tracking-widest border-red-200 text-red-600 bg-red-50">
             {reports?.filter(r => r.status === 'pending').length || 0} Open Cases
           </Badge>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8 max-w-lg">
          <TabsTrigger value="pending" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
            <AlertCircle className="h-3 w-3" /> Pending
          </TabsTrigger>
          <TabsTrigger value="resolved" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
            <CheckCircle2 className="h-3 w-3" /> Resolved
          </TabsTrigger>
          <TabsTrigger value="dismissed" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
            <Trash2 className="h-3 w-3" /> Dismissed
          </TabsTrigger>
        </TabsList>

        <div className="grid gap-6">
          {isLoading ? (
            <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>
          ) : filteredReports.length > 0 ? (
            filteredReports.map((report) => (
              <Card key={report.id} className="rounded-3xl border-none shadow-xl hover:shadow-2xl transition-all overflow-hidden group">
                 <div className={cn(
                   "h-2 w-full",
                   report.reason === 'fraud_scam' ? "bg-red-500" : "bg-orange-500"
                 )} />
                 <CardContent className="p-8 grid md:grid-cols-4 gap-8">
                    <div className="md:col-span-3 space-y-4">
                       <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                             <Flag className="h-5 w-5" />
                          </div>
                          <div>
                             <h3 className="text-xl font-black italic uppercase tracking-tighter leading-none">
                                {report.reason.replace('_', ' ')}
                             </h3>
                             <p className="text-[10px] uppercase font-black opacity-30 tracking-widest mt-1">
                               Violation ID: {report.id.substring(0, 10)}
                             </p>
                          </div>
                       </div>

                       <div className="bg-muted/40 p-5 rounded-[2rem] border-2 border-dashed">
                          <p className="text-sm font-medium italic leading-relaxed">"{report.description}"</p>
                       </div>

                       <div className="flex flex-wrap gap-4 text-[10px] font-black uppercase tracking-widest">
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full">
                             <UserIcon className="h-3 w-3 text-primary" /> Target: {report.reportedUserId.substring(0, 8)}
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full">
                             <Filter className="h-3 w-3 text-primary" /> Category: {report.reportedContentType}
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full">
                             <Clock className="h-3 w-3 text-primary" /> Reported <RelativeTime date={report.timestamp?.toDate ? report.timestamp.toDate() : new Date()} />
                          </div>
                       </div>
                    </div>

                    <div className="flex flex-col gap-3 justify-center border-l border-dashed pl-8">
                       {activeTab === 'pending' ? (
                         <>
                            <Button className="rounded-xl h-12 bg-green-600 hover:bg-green-700 shadow-lg font-black uppercase italic tracking-tighter gap-2" onClick={() => handleResolve(report.id, 'resolved')}>
                               <CheckCircle2 className="h-4 w-4" /> Resolve
                            </Button>
                            <Button variant="outline" className="rounded-xl h-12 font-black uppercase italic tracking-tighter gap-2" onClick={() => handleResolve(report.id, 'dismissed')}>
                               Dismiss Case
                            </Button>
                         </>
                       ) : (
                         <Button variant="ghost" className="rounded-xl h-12 text-destructive font-black uppercase italic tracking-tighter gap-2" onClick={() => handleDelete(report.id)}>
                            <Trash2 className="h-4 w-4" /> Purge History
                         </Button>
                       )}
                       <Button variant="ghost" className="rounded-xl h-10 text-[9px] font-black uppercase tracking-widest gap-2 opacity-40 hover:opacity-100" onClick={() => window.open(`/profile/${report.reportedUserId}`, '_blank')}>
                          <ExternalLink className="h-3 w-3" /> Inspect Identity
                       </Button>
                    </div>
                 </CardContent>
              </Card>
            ))
          ) : (
            <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
               <CheckCircle2 className="h-16 w-16 mx-auto text-green-500 opacity-20 mb-4 animate-bounce" />
               <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Queue Cleared</h3>
               <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto mt-2">All community violations in the "{activeTab}" segment have been addressed.</p>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}
