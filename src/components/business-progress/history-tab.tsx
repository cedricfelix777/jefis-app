
'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase } from '@/firebase';
import { doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProgressEntry } from '@/lib/types/business-progress';
import { format } from 'date-fns';
import { 
  RotateCcw, 
  Trash2, 
  Search, 
  Filter, 
  History, 
  ArrowUpRight, 
  ArrowDownLeft,
  Calendar,
  User,
  Zap
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export function HistoryTab({ entries, groupId }: { entries: ProgressEntry[], groupId: string }) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return entries.filter(e => 
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase()) ||
      e.memberName.toLowerCase().includes(search.toLowerCase())
    );
  }, [entries, search]);

  const handleRestore = async (entry: ProgressEntry) => {
    if (!firestore || !user) return;
    try {
        const entriesRef = doc(firestore, 'business_groups', groupId, 'entries', `restored_${Date.now()}`);
        await setDoc(entriesRef, {
            ...entry,
            id: undefined,
            action: 'restored',
            timestamp: serverTimestamp(),
            restoredBy: user.displayName || 'Admin'
        });
        toast({ title: "Version Restored ✨", description: "A new entry has been created from this history point." });
    } catch (e) {
        toast({ variant: 'destructive', title: "Restore Failed" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    if (confirm("Verify Deletion: This record will be permanently purged from the business node. Proceed?")) {
        await deleteDoc(doc(firestore, 'business_groups', groupId, 'entries', id));
        toast({ title: "Entry Purged" });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search history by member or description..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-11 h-12 rounded-full border-none bg-muted/40 shadow-inner"
          />
        </div>
        <div className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <History className="h-3 w-3" /> Event Log
        </div>
      </header>

      <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden">
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-10">
              <TableRow className="border-none">
                <TableHead className="text-[10px] font-black uppercase py-4 pl-8">Chronology</TableHead>
                <TableHead className="text-[10px] font-black uppercase">Details & Node</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-right">Value Adjustment</TableHead>
                <TableHead className="w-24 text-right pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => (
                <TableRow key={e.id} className="group border-muted/20 hover:bg-muted/5 transition-colors">
                  <TableCell className="py-6 pl-8">
                     <div className="flex flex-col">
                        <span className="text-sm font-black italic tracking-tighter text-indigo-600">{format(new Date(e.date), 'MMM dd')}</span>
                        <span className="text-[9px] uppercase font-bold opacity-30">{format(new Date(e.date), 'yyyy')}</span>
                     </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <p className="font-bold text-sm leading-tight line-clamp-1">{e.description}</p>
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="bg-muted px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border">{e.category}</span>
                        <div className="flex items-center gap-1.5 text-[9px] font-bold opacity-40">
                           <User className="h-3 w-3" /> {e.memberName}
                        </div>
                        {e.action === 'restored' && (
                            <Badge variant="outline" className="h-4 text-[7px] font-black uppercase text-amber-600 border-amber-200 bg-amber-50">Restored</Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                     <div className="flex flex-col items-end">
                        <div className={cn(
                            "text-lg font-black italic tracking-tighter flex items-center gap-1",
                            e.type === 'income' ? "text-green-600" : "text-red-500"
                        )}>
                           {e.type === 'income' ? <ArrowUpRight className="h-3 w-3"/> : <ArrowDownLeft className="h-3 w-3"/>}
                           {e.amount.toLocaleString()}
                        </div>
                        <span className="text-[8px] uppercase font-bold opacity-20">Verified TZS</span>
                     </div>
                  </TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-indigo-50 hover:text-indigo-600" onClick={() => handleRestore(e)} title="Restore Version">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-red-50 hover:text-red-600" onClick={() => handleDelete(e.id)} title="Purge Record">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-32 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-20">
                      <Zap className="h-10 w-10" />
                      <p className="text-xs font-black uppercase tracking-widest italic">No matching historical nodes found.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}
