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
    ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

const CATEGORIES = ["Food", "Electronics", "Fashion", "Household", "Health", "Office", "Other"];

/**
 * @fileOverview Hardened Shopping List Tool.
 * Integrated with basic pricing logic for the Lifestyle Suite.
 */
export default function ShoppingListPage() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    
    const [newItem, setNewItem] = useState('');
    const [price, setPrice] = useState('');
    const [selectedCat, setSelectedCat] = useState('Food');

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

        try {
            await addDocumentNonBlocking(shoppingRef, {
                text: newItem.trim(),
                price: parseFloat(price) || 0,
                category: selectedCat,
                completed: false,
                createdAt: serverTimestamp()
            });
            setNewItem('');
            setPrice('');
            toast({ title: "Item Archived ✨" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Sync Failed" });
        }
    };

    const totalBudget = useMemo(() => {
        if (!items) return 0;
        return items.reduce((sum, i) => sum + (i.price || 0), 0);
    }, [items]);

    const toggleComplete = async (id: string, current: boolean) => {
        if (!shoppingRef) return;
        const itemRef = doc(shoppingRef, id);
        await updateDocumentNonBlocking(itemRef, { completed: !current });
    };

    const handleDelete = async (id: string) => {
        if (!shoppingRef) return;
        deleteDocumentNonBlocking(doc(shoppingRef, id));
    };

    const clearCompleted = async () => {
        if (!items || !shoppingRef) return;
        const completed = items.filter(i => i.completed);
        for (const item of completed) {
            deleteDocumentNonBlocking(doc(shoppingRef, item.id));
        }
        toast({ title: "Checklist Cleaned" });
    };

    if (isLoading && !items) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft className="h-5 w-5" /></Button>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Shopping List</h1>
                        <p className="text-sm text-muted-foreground font-medium">Strategic Purchase Protocol.</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase opacity-40">Est. Total</p>
                    <p className="text-2xl font-black italic text-primary">TZS {totalBudget.toLocaleString()}</p>
                </div>
            </header>

            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-primary/5 p-8 border-b">
                    <form onSubmit={handleAdd} className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">New Entry</Label>
                                <Input 
                                    value={newItem} 
                                    onChange={e => setNewItem(e.target.value)} 
                                    placeholder="What do you need?" 
                                    className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Est. Price (TZS)</Label>
                                    <Input 
                                        type="number"
                                        value={price} 
                                        onChange={e => setPrice(e.target.value)} 
                                        placeholder="0.00" 
                                        className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"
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
                            </div>
                        </div>
                        <Button type="submit" className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl" disabled={!newItem.trim()}>
                            <Plus className="h-6 w-6 mr-2" /> Add to List
                        </Button>
                    </form>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-muted/50">
                        {items?.map(item => (
                            <div key={item.id} className="flex items-center justify-between p-6 hover:bg-muted/5 transition-colors group">
                                <div className="flex items-center gap-4 flex-1">
                                    <button onClick={() => toggleComplete(item.id, item.completed)}>
                                        {item.completed ? <CheckCircle2 className="h-6 w-6 text-green-500" /> : <Circle className="h-6 w-6 opacity-20" />}
                                    </button>
                                    <div className="min-w-0">
                                        <p className={cn("text-lg font-bold leading-tight truncate", item.completed && "line-through opacity-40 italic")}>
                                            {item.text}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{item.category}</Badge>
                                            {item.price > 0 && <span className="text-[9px] font-bold text-muted-foreground">TZS {item.price.toLocaleString()}</span>}
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" className="rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(item.id)}>
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            </div>
                        ))}
                        {(!items || items.length === 0) && (
                            <div className="py-32 text-center opacity-30 italic flex flex-col items-center gap-4">
                                <ShoppingBag className="h-12 w-12" />
                                <p className="font-bold uppercase text-sm tracking-widest">List Empty Node</p>
                            </div>
                        )}
                    </div>
                </CardContent>
                {items && items.some(i => i.completed) && (
                    <CardFooter className="p-4 bg-muted/20 flex justify-center">
                        <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100" onClick={clearCompleted}>
                            Clear Completed Items
                        </Button>
                    </CardFooter>
                )}
            </Card>

            <div className="bg-primary/5 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 flex items-start gap-4">
                <Zap className="h-6 w-6 text-primary shrink-0 mt-0.5 animate-pulse" />
                <div>
                    <p className="text-sm font-black uppercase tracking-tighter text-primary">High-Speed Sync Active</p>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">Your shopping nodes are synchronized across all devices in real-time. 🌿</p>
                </div>
            </div>
        </div>
    );
}
