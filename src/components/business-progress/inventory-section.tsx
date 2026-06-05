
'use client';

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, setDoc, deleteDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, Plus, Trash2, AlertTriangle, CheckCircle2, ShoppingCart, Loader2, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export function InventorySection({ groupId }: { groupId: string }) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  const inventoryQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'business_groups', groupId, 'inventory'), orderBy('name', 'asc'));
  }, [firestore, groupId]);

  const { data: items, isLoading } = useCollection<any>(inventoryQuery);

  const handleAddItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore) return;
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const newItem = {
      name: formData.get('name'),
      stock: Number(formData.get('stock')),
      reorderLevel: Number(formData.get('reorder')),
      unitPrice: Number(formData.get('price')),
      lastUpdated: serverTimestamp()
    };

    try {
      await setDoc(doc(collection(firestore, 'business_groups', groupId, 'inventory')), newItem);
      toast({ title: "Asset Node Archived ✨" });
      setIsAdding(false);
    } catch (e) {
      toast({ variant: 'destructive', title: "Sync Failed" });
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (id: string, delta: number) => {
    const itemRef = doc(firestore!, 'business_groups', groupId, 'inventory', id);
    await updateDoc(itemRef, {
        stock: increment(delta),
        lastUpdated: serverTimestamp()
    });
  };

  const deleteItem = async (id: string) => {
    if (confirm("Verify Disposal: Permanently purge this asset node?")) {
        await deleteDoc(doc(firestore!, 'business_groups', groupId, 'inventory', id));
        toast({ title: "Node Purged" });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div className="space-y-1">
            <h3 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                <Package className="h-6 w-6 text-primary" /> Inventory Ledger
            </h3>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest opacity-60">Manage your commercial assets.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} className="rounded-full h-11 px-6 font-black uppercase italic tracking-widest gap-2">
            {isAdding ? <XCircle /> : <Plus className="h-4 w-4" />} {isAdding ? 'Close Studio' : 'Log New Asset'}
        </Button>
      </header>

      {isAdding && (
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden animate-in slide-in-from-top-4">
           <CardHeader className="bg-primary/5 p-8 border-b">
             <CardTitle className="text-xl font-black italic uppercase tracking-tighter">Draft Asset Protocol</CardTitle>
           </CardHeader>
           <CardContent className="p-8">
             <form onSubmit={handleAddItem} className="grid sm:grid-cols-4 gap-6">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Item Identity</Label>
                    <Input name="name" required placeholder="e.g. Solar Charger" className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Current Stock</Label>
                    <Input name="stock" type="number" required defaultValue="0" className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Reorder Level</Label>
                    <Input name="reorder" type="number" required defaultValue="5" className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Unit Value (TZS)</Label>
                    <Input name="price" type="number" required placeholder="0.00" className="h-12 rounded-xl" />
                </div>
                <Button type="submit" className="sm:col-span-4 h-14 rounded-2xl font-black uppercase italic tracking-widest" disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" /> : "Verify & Deploy Asset"}
                </Button>
             </form>
           </CardContent>
        </Card>
      )}

      <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-card">
         <ScrollArea className="h-[500px]">
            <Table>
                <TableHeader className="bg-muted/50">
                    <TableRow className="border-none">
                        <TableHead className="text-[10px] font-black uppercase py-4 pl-8">Asset Node</TableHead>
                        <TableHead className="text-[10px] font-black uppercase text-center">Operational Stock</TableHead>
                        <TableHead className="text-[10px] font-black uppercase text-right">Unit Value</TableHead>
                        <TableHead className="w-20 pr-8"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {items?.map((item: any) => {
                        const isLow = item.stock <= item.reorderLevel;
                        return (
                            <TableRow key={item.id} className="group border-muted/20 hover:bg-muted/5 transition-colors">
                                <TableCell className="py-6 pl-8">
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "h-10 w-10 rounded-xl flex items-center justify-center shadow-inner",
                                            isLow ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
                                        )}>
                                            {isLow ? <AlertTriangle className="h-5 w-5" /> : <Package className="h-5 w-5" />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm leading-tight">{item.name}</p>
                                            <p className={cn("text-[9px] font-black uppercase tracking-widest mt-1", isLow ? "text-amber-600" : "text-green-600")}>
                                                {isLow ? 'Critical Node: Reorder' : 'Node Operational'}
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-center">
                                    <div className="flex items-center justify-center gap-4">
                                        <button onClick={() => updateStock(item.id, -1)} className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center hover:bg-red-50 text-red-600 transition-colors shadow-sm">
                                            -
                                        </button>
                                        <span className="text-xl font-black italic tracking-tighter w-12">{item.stock}</span>
                                        <button onClick={() => updateStock(item.id, 1)} className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center hover:bg-green-50 text-green-600 transition-colors shadow-sm">
                                            +
                                        </button>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <p className="text-sm font-black italic tracking-tighter text-primary">TZS {item.unitPrice.toLocaleString()}</p>
                                    <p className="text-[8px] uppercase font-bold opacity-30">Total: {(item.stock * item.unitPrice).toLocaleString()}</p>
                                </TableCell>
                                <TableCell className="pr-8">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteItem(item.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                    {(!items || items.length === 0) && !isLoading && (
                        <TableRow>
                            <TableCell colSpan={4} className="py-40 text-center">
                                <div className="flex flex-col items-center gap-4 opacity-20">
                                    <Package className="h-16 w-16" />
                                    <p className="text-xs font-black uppercase tracking-[0.3em]">No Assets Logged</p>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
         </ScrollArea>
      </Card>

      <div className="bg-indigo-950 text-white rounded-[2.5rem] p-10 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-32 w-32" /></div>
          <div className="relative z-10 max-w-sm">
              <h4 className="text-2xl font-black italic uppercase tracking-tighter">Inventory Valuation</h4>
              <p className="text-xs text-indigo-200 mt-2 leading-relaxed">
                  Total capital currently held in asset nodes. This valuation is updated instantly after every stock adjustment.
              </p>
          </div>
          <div className="text-center sm:text-right relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-1">Ecosystem Asset Value</p>
              <p className="text-5xl font-black italic tracking-tighter text-primary shadow-primary/20">
                  TZS {items?.reduce((s: number, i: any) => s + (i.stock * i.unitPrice), 0).toLocaleString()}
              </p>
          </div>
      </div>
    </div>
  );
}

function XCircle(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
        </svg>
    )
}

