'use client';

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
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [search, setSearch] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const handleExport = () => {
        if (!filtered.length) return;
        const data = JSON.stringify(filtered, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `jefis_investment_history_${Date.now()}.json`;
        link.click();
        toast({ title: "History Exported! 📱", description: "JSON archive saved to phone storage." });
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user || !firestore) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                if (!Array.isArray(data)) throw new Error("Invalid format");

                toast({ title: "Importing...", description: `Processing ${data.length} records.` });
                
                const colRef = collection(firestore, 'users', user.uid, 'lifestyle', 'investments');
                for (const item of data) {
                    // Prevent exact duplicates by simple title check (could be more robust)
                    const existing = records?.find(r => r.title === item.title && r.initialInvestment === item.initialInvestment);
                    if (!existing) {
                        await setDoc(doc(colRef), {
                            ...item,
                            id: undefined,
                            createdAt: serverTimestamp(),
                            imported: true
                        });
                    }
                }
                toast({ title: "Import Successful! ✨" });
            } catch (err) {
                toast({ variant: 'destructive', title: "Import Failed", description: "The file structure is not recognized." });
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-md w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search appraisals by project title..." 
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="pl-11 h-12 rounded-full border-none bg-muted/40 shadow-inner"
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Button variant="outline" className="flex-1 sm:flex-none rounded-full h-11 gap-2 border-primary/20" onClick={handleExport}>
                        <Download className="h-4 w-4" /> Export
                    </Button>
                    <Button variant="outline" className="flex-1 sm:flex-none rounded-full h-11 gap-2 border-primary/20" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="h-4 w-4" /> Import
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />
                </div>
            </header>

            <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-card">
                <ScrollArea className="h-[600px]">
                    <Table>
                        <TableHeader className="bg-muted/50 sticky top-0 z-20">
                            <TableRow className="border-none">
                                <TableHead className="text-[10px] font-black uppercase py-6 pl-10">Archive Date</TableHead>
                                <TableHead className="text-[10px] font-black uppercase">Appraisal Node</TableHead>
                                <TableHead className="text-[10px] font-black uppercase text-right">Strategic Metrics</TableHead>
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
                                            <span className="text-sm font-black italic tracking-tighter text-primary">
                                                {format(r.createdAt?.toDate?.() || new Date(), 'MMM dd')}
                                            </span>
                                            <span className="text-[9px] uppercase font-bold opacity-30">
                                                {format(r.createdAt?.toDate?.() || new Date(), 'yyyy')}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1.5">
                                            <p className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{r.title}</p>
                                            <div className="flex items-center gap-3">
                                                <span className={cn(
                                                    "text-[9px] px-3 py-1 rounded-full font-black uppercase flex items-center gap-1.5 shadow-sm",
                                                    r.results.decision === 'Accept' ? "bg-green-600 text-white" : "bg-red-600 text-white"
                                                )}>
                                                    {r.results.decision === 'Accept' ? <CheckCircle2 className="h-2.5 w-2.5" /> : <XCircle className="h-2.5 w-2.5" />}
                                                    {r.results.decision}
                                                </span>
                                                <span className="text-[10px] font-bold opacity-30 uppercase tracking-widest">
                                                    Cap: {r.initialInvestment.toLocaleString()}
                                                </span>
                                                {r.imported && <span className="text-[8px] font-black bg-blue-100 text-blue-600 px-2 rounded-full">Imported</span>}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex flex-col items-end gap-1">
                                            <div className={cn("text-2xl font-black italic tracking-tighter", r.results.npv > 0 ? "text-green-600" : "text-red-500")}>
                                                NPV: {Math.round(r.results.npv).toLocaleString()}
                                            </div>
                                            <div className="flex items-center gap-4 text-[10px] font-black uppercase opacity-40 tracking-widest">
                                                <span>IRR: {r.results.irr.toFixed(1)}%</span>
                                                <span>PI: {r.results.pi.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="pr-10">
                                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 h-10 w-10 rounded-full hover:bg-red-50 hover:text-red-500 transition-all" onClick={() => handleDelete(r.id)}>
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {filtered.length === 0 && !isLoading && (
                        <div className="py-40 text-center flex flex-col items-center gap-6">
                            <div className="h-24 w-24 bg-muted/40 rounded-[2.5rem] flex items-center justify-center">
                                <HistoryIcon className="h-10 w-10 opacity-10" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter opacity-30">Archive Silent</h3>
                                <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-40">No historical appraisals found.</p>
                            </div>
                        </div>
                    )}
                </ScrollArea>
            </Card>
        </div>
    );
}
