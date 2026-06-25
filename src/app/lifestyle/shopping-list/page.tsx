'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, where, doc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { 
    ShoppingBag, 
    Plus, 
    Trash2, 
    CheckCircle2, 
    Circle, 
    Loader2, 
    ArrowLeft, 
    Zap,
    Coins,
    Calculator,
    ShieldCheck,
    TrendingUp,
    TrendingDown,
    Hash,
    Target,
    BarChart3
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { Progress } from '@/components/ui/progress';
import { audioManager } from '@/lib/audio-manager';

const CATEGORIES = ["Food", "Electronics", "Fashion", "Household", "Health", "Office", "Other"];
const PRIORITIES = [
    { label: "High", value: "high", color: "bg-red-500" },
    { label: "Medium", value: "medium", color: "bg-amber-500" },
    { label: "Low", value: "low", color: "bg-blue-500" }
];

/**
 * @fileOverview High-Fidelity Strategic Shopping List.
 * Features: Estimated vs Actual Pricing, Quantity Logic, and Priority Protocols.
 */
export default function ShoppingListPage() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    
    const [newItem, setNewItem] = useState('');
    const [estPrice, setEstPrice] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [selectedCat, setSelectedCat] = useState('Food');
    const [priority, setPriority] = useState('medium');

    const shoppingRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'lifestyle', 'shoppingList', 'items');
    }, [user, firestore]);

    const itemsQuery = useMemoFirebase(() => {
        if (!shoppingRef) return null;
        return query(shoppingRef, orderBy('createdAt', 'desc'));
    }, [shoppingRef]);

    const { data: items, isLoading } = useCollection<any>(itemsQuery);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItem.trim() || !shoppingRef) return;

        audioManager.vibrate(30);
        try {
            await addDocumentNonBlocking(shoppingRef, {
                text: newItem.trim(),
                estimatedPrice: (parseFloat(estPrice) || 0) * (parseInt(quantity) || 1),
                unitPrice: parseFloat(estPrice) || 0,
                actualPrice: 0,
                quantity: parseInt(quantity) || 1,
                category: selectedCat,
                priority: priority,
                completed: false,
                createdAt: serverTimestamp()
            });
            setNewItem('');
            setEstPrice('');
            setQuantity('1');
            toast({ title: "Item Archived ✨" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Sync Failed" });
        }
    };

    const stats = useMemo(() => {
        if (!items) return { estimated: 0, actual: 0, savings: 0, progress: 0 };
        const estimated = items.reduce((sum: number, i: any) => sum + (i.estimatedPrice || 0), 0);
        const actual = items.reduce((sum: number, i: any) => sum + (i.completed ? (i.actualPrice || i.estimatedPrice) : 0), 0);
        const completedCount = items.filter((i: any) => i.completed).length;
        const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;
        
        return { 
            estimated, 
            actual, 
            savings: estimated - actual,
            progress 
        };
    }, [items]);

    const toggleComplete = async (item: any) => {
        if (!shoppingRef) return;
        audioManager.vibrate(20);
        const itemRef = doc(shoppingRef, item.id);
        const nextState = !item.completed;
        
        await updateDocumentNonBlocking(itemRef, { 
            completed: nextState,
            // Default actual price to estimated if just marking as done
            actualPrice: nextState ? (item.actualPrice || item.estimatedPrice) : 0
        });
    };

    const updateActualPrice = async (id: string, val: string) => {
        if (!shoppingRef) return;
        const price = parseFloat(val) || 0;
        const itemRef = doc(shoppingRef, id);
        updateDocumentNonBlocking(itemRef, { actualPrice: price });
    };

    const handleDelete = async (id: string) => {
        if (!shoppingRef) return;
        audioManager.vibrate(10);
        deleteDocumentNonBlocking(doc(shoppingRef, id));
    };

    if (isLoading && !items) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="container max-w-3xl mx-auto py-12 px-4 pb-32 space-y-10 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-muted/20"><ArrowLeft className="h-5 w-5" /></Button>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Shopping List</h1>
                        <p className="text-sm text-muted-foreground font-medium mt-1">Strategic Purchase Protocol.</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <StatNode label="Estimated" value={stats.estimated} color="text-muted-foreground" />
                    <div className="h-8 w-px bg-muted" />
                    <StatNode label="Actual Spent" value={stats.actual} color="text-primary" />
                </div>
            </header>

            {/* Global Progress Node */}
            <Card className="rounded-[2rem] border-none shadow-lg bg-primary/5 p-6 space-y-4">
                <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Procurement Progress</span>
                    </div>
                    <span className="text-2xl font-black italic tracking-tighter text-primary">{Math.round(stats.progress)}%</span>
                </div>
                <Progress value={stats.progress} className="h-2 bg-primary/10" />
            </Card>

            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-primary/5 p-8 border-b">
                    <form onSubmit={handleAdd} className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">New Entry</Label>
                                <Input 
                                    value={newItem} 
                                    onChange={e => setNewItem(e.target.value)} 
                                    placeholder="What do you need to procure?" 
                                    className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold text-lg px-6"
                                />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="space-y-2 col-span-2 md:col-span-1">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Est. Unit Price</Label>
                                    <Input 
                                        type="number"
                                        value={estPrice} 
                                        onChange={e => setEstPrice(e.target.value)} 
                                        placeholder="0" 
                                        className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Qty</Label>
                                    <Input 
                                        type="number"
                                        value={quantity} 
                                        onChange={e => setQuantity(e.target.value)} 
                                        className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold text-center"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Category</Label>
                                    <Select value={selectedCat} onValueChange={setSelectedCat}>
                                        <SelectTrigger className="h-12 rounded-xl border-none bg-muted/30 shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                        <SelectContent className="rounded-2xl">
                                            {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Priority</Label>
                                    <Select value={priority} onValueChange={setPriority}>
                                        <SelectTrigger className="h-12 rounded-xl border-none bg-muted/30 shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                        <SelectContent className="rounded-2xl">
                                            {PRIORITIES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                        <Button type="submit" className="w-full h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-xl text-lg" disabled={!newItem.trim()}>
                            <Plus className="h-6 w-6 mr-2" /> Add to List
                        </Button>
                    </form>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-muted/50">
                        {items?.map(item => {
                            const diff = (item.estimatedPrice || 0) - (item.actualPrice || 0);
                            const isOverBudget = diff < 0 && item.completed;
                            const priorityColor = PRIORITIES.find(p => p.value === item.priority)?.color || 'bg-muted';

                            return (
                                <div key={item.id} className={cn(
                                    "flex flex-col p-6 transition-all group",
                                    item.completed ? "bg-muted/10 opacity-70" : "hover:bg-muted/5"
                                )}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-start gap-4 flex-1">
                                            <button onClick={() => toggleComplete(item)} className="mt-1">
                                                {item.completed ? <CheckCircle2 className="h-7 w-7 text-green-500 animate-in zoom-in" /> : <Circle className="h-7 w-7 opacity-20" />}
                                            </button>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div className={cn("h-1.5 w-1.5 rounded-full", priorityColor)} title={`${item.priority} priority`} />
                                                    <p className={cn("text-xl font-black italic uppercase tracking-tighter truncate", item.completed && "line-through opacity-40")}>
                                                        {item.text}
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{item.category}</Badge>
                                                    <span className="text-[10px] font-bold text-muted-foreground">Qty: {item.quantity}</span>
                                                    <span className="text-[10px] font-bold text-muted-foreground opacity-40">Est: {item.estimatedPrice?.toLocaleString()} TZS</span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(item.id)}>
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </div>

                                    {/* Sub-node for Actual Price Input and Variance */}
                                    <div className="mt-4 ml-11 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-dashed">
                                        <div className="flex items-center gap-3">
                                            <Label className="text-[9px] font-black uppercase opacity-40">Actual Price Paid:</Label>
                                            <div className="relative">
                                                <Input 
                                                    type="number" 
                                                    placeholder={item.estimatedPrice?.toString()}
                                                    value={item.actualPrice || ''}
                                                    onChange={(e) => updateActualPrice(item.id, e.target.value)}
                                                    className="h-9 w-32 rounded-lg bg-background border-muted text-xs font-bold shadow-sm"
                                                />
                                            </div>
                                        </div>

                                        {item.completed && item.actualPrice > 0 && (
                                            <div className={cn(
                                                "flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase",
                                                isOverBudget ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-600 border border-green-100"
                                            )}>
                                                {isOverBudget ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                                {isOverBudget ? 'Over Budget:' : 'Savings:'} {Math.abs(diff).toLocaleString()} TZS
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        {(!items || items.length === 0) && (
                            <div className="py-40 text-center opacity-30 italic flex flex-col items-center gap-4">
                                <ShoppingBag className="h-16 w-16 mb-2" />
                                <div className="space-y-1">
                                    <p className="font-black italic uppercase text-xl tracking-tighter">Inventory Silent</p>
                                    <p className="text-xs uppercase font-bold tracking-widest">Establish your first procurement node above.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid sm:grid-cols-2 gap-6">
                <Card className="rounded-[2.5rem] bg-indigo-950 text-white p-8 border-none shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12 transition-transform group-hover:scale-110"><BarChart3 className="h-24 w-24" /></div>
                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Audit Status</p>
                        </div>
                        <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Financial Variance</h4>
                        <div className="pt-2">
                            <p className={cn(
                                "text-4xl font-black italic tracking-tighter",
                                stats.savings >= 0 ? "text-green-400" : "text-red-400"
                            )}>
                                {stats.savings >= 0 ? '+' : ''}{stats.savings.toLocaleString()} TZS
                            </p>
                            <p className="text-[9px] font-bold uppercase opacity-40 mt-1">Net Savings from estimates</p>
                        </div>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-primary/5 p-8 flex flex-col justify-center">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-primary">
                            <Zap className="h-5 w-5 fill-current animate-pulse" />
                            <h4 className="font-black italic uppercase tracking-tighter">Pro Tip</h4>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium leading-relaxed italic">
                            "Record the actual price after checkout to analyze your spending trends. Estel uses this variance data to improve your future budgeting precision." 🌿
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function StatNode({ label, value, color }: { label: string, value: number, color: string }) {
    return (
        <div className="text-right">
            <p className="text-[9px] font-black uppercase tracking-widest opacity-40 leading-none mb-1">{label}</p>
            <p className={cn("text-xl font-black italic tracking-tighter leading-none", color)}>
                {value.toLocaleString()} <span className="text-[10px]">TZS</span>
            </p>
        </div>
    );
}

