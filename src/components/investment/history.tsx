
'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { 
  Trash2, 
  Search, 
  History, 
  TrendingUp, 
  TrendingDown,
  Download,
  Calendar,
  CheckCircle2,
  XCircle,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export function InvestmentHistory() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [search, setSearch] = useState('');

    const historyQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'users', user.uid, 'lifestyle', 'investments'),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: records, isLoading } = useCollection<any>(historyQuery);

    const filtered = useMemo(() => {
        if (!records) return [];
        return records.filter(r => 
            r.title?.toLowerCase().includes(search.toLowerCase())
        );
    }, [records, search]);

    const handleDelete = async (id: string) => {
        if (!firestore || !user) return;
        if (confirm("Verify Deletion: This appraisal node will be permanently purged. Proceed?")) {
            await deleteDoc(doc(firestore, 'users', user.uid, 'lifestyle', 'investments', id));
            toast({ title: "Appraisal Purged" });
        }
    };

    const exportData = () => {
        if (!filtered.length) return;
        const data = JSON.stringify(filtered, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `investment_history_${Date.now()}.json`;
        link.click();
        toast({ title: "History Exported! 📱" });
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-md w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search appraisals..." 
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="pl-11 h-12 rounded-full border-none bg-muted/40 shadow-inner"
                    />
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="rounded-full h-10 gap-2 border-primary/20" onClick={exportData}>
                        <Download className="h-4 w-4" /> Export
                    </Button>
                </div>
            </header>

            <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden">
                <ScrollArea className="h-[600px]">
                    <Table>
                        <TableHeader className="bg-muted/50 sticky top-0 z-10">
                            <TableRow className="border-none">
                                <TableHead className="text-[10px] font-black uppercase py-4 pl-8">Event Node</TableHead>
                                <TableHead className="text-[10px] font-black uppercase">Appraisal Target</TableHead>
                                <TableHead className="text-[10px] font-black uppercase text-right">Metrics</TableHead>
                                <TableHead className="w-16"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((r) => (
                                <TableRow key={r.id} className="group border-muted/20 hover:bg-muted/5 transition-colors">
                                    <TableCell className="py-6 pl-8">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-black italic tracking-tighter text-primary">
                                                {format(r.createdAt?.toDate?.() || new Date(), 'MMM dd')}
                                            </span>
                                            <span className="text-[9px] uppercase font-bold opacity-30">
                                                {format(r.createdAt?.toDate?.() || new Date(), 'yyyy')}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1">
                                            <p className="font-bold text-base leading-tight">{r.title}</p>
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "text-[8px] px-2 py-0.5 rounded-full font-black uppercase flex items-center gap-1",
                                                    r.results.decision === 'Accept' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                                )}>
                                                    {r.results.decision === 'Accept' ? <CheckCircle2 className="h-2 w-2" /> : <XCircle className="h-2 w-2" />}
                                                    {r.results.decision}
                                                </span>
                                                <span className="text-[9px] font-bold opacity-30 uppercase tracking-widest">
                                                    Capital: {r.initialInvestment.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex flex-col items-end gap-1">
                                            <div className={cn("text-lg font-black italic tracking-tighter", r.results.npv > 0 ? "text-green-600" : "text-red-500")}>
                                                NPV: {r.results.npv.toLocaleString()}
                                            </div>
                                            <div className="flex items-center gap-3 text-[9px] font-black uppercase opacity-40">
                                                <span>IRR: {r.results.irr.toFixed(1)}%</span>
                                                <span>PI: {r.results.pi.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="pr-8">
                                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 text-destructive" onClick={() => handleDelete(r.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {filtered.length === 0 && (
                        <div className="py-32 text-center opacity-20 italic font-medium flex flex-col items-center gap-4">
                            <History className="h-12 w-12" />
                            No historical appraisals recorded.
                        </div>
                    )}
                </ScrollArea>
            </Card>
        </div>
    );
}
