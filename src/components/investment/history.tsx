"use client";

import React, { useState, useMemo, useRef } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { 
  Trash2, 
  Search, 
  History as HistoryIcon, 
  Download, 
  Upload,
  Calendar,
  CheckCircle2,
  XCircle,
  Zap,
  Loader2,
  Plus
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export function InvestmentHistory() {
    const { firestore, user } = useFirebase() || {};
    const { toast } = useToast();
    const [search, setSearch] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Standardized Lifestyle Path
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
        if (confirm("Verify Deletion: Purge this appraisal node?")) {
            await deleteDoc(doc(firestore, 'users', user.uid, 'lifestyle', 'investments', id));
            toast({ title: "Appraisal Purged" });
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-md w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search project title..." value={search} onChange={e => setSearch(e.target.value)} className="pl-11 h-12 rounded-full border-none bg-muted/40 shadow-inner" />
                </div>
            </header>

            <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-card">
                <ScrollArea className="h-[600px]">
                    <Table>
                        <TableHeader className="bg-muted/50 sticky top-0 z-20">
                            <TableRow className="border-none">
                                <TableHead className="text-[10px] font-black uppercase py-6 pl-10">Archive Date</TableHead>
                                <TableHead className="text-[10px] font-black uppercase">Appraisal Node</TableHead>
                                <TableHead className="text-[10px] font-black uppercase text-right">Metrics</TableHead>
                                <TableHead className="w-20 pr-10"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={4} className="py-32 text-center"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto opacity-20" /></TableCell></TableRow>
                            ) : filtered.map((r) => (
                                <TableRow key={r.id} className="group border-muted/20 hover:bg-muted/5 transition-colors">
                                    <TableCell className="py-8 pl-10">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-black italic text-primary">{format(r.createdAt?.toDate?.() || new Date(), 'MMM dd')}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1.5">
                                            <p className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{r.title}</p>
                                            <div className="flex items-center gap-3">
                                                <span className={cn("text-[9px] px-3 py-1 rounded-full font-black uppercase flex items-center gap-1.5", r.results.decision === 'Accept' ? "bg-green-600 text-white" : "bg-red-600 text-white")}>
                                                    {r.results.decision}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex flex-col items-end gap-1">
                                            <div className={cn("text-2xl font-black italic tracking-tighter", r.results.npv > 0 ? "text-green-600" : "text-red-500")}>NPV: {Math.round(r.results.npv).toLocaleString()}</div>
                                            <div className="flex items-center gap-4 text-[10px] font-black uppercase opacity-40"><span>IRR: {r.results.irr.toFixed(1)}%</span></div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="pr-10">
                                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 h-10 w-10 rounded-full hover:bg-red-50 hover:text-red-500 transition-all" onClick={() => handleDelete(r.id)}><Trash2 className="h-5 w-5" /></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </Card>
        </div>
    );
}
