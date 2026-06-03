
'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, where, doc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
    ShoppingBag, 
    Plus, 
    Trash2, 
    CheckCircle2, 
    Circle, 
    Loader2, 
    ArrowLeft, 
    Zap,
    Filter,
    X,
    ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

const CATEGORIES = ["Food", "Electronics", "Fashion", "Household", "Health", "Office", "Other"];

export default function ShoppingListPage() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [newItem, setNewItem] = useState('');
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
                category: selectedCat,
                completed: false,
                createdAt: serverTimestamp()
            });
            setNewItem('');
            toast({ title: "Item Added ✨" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Sync Failed" });
        }
    };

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
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft className="h-5 w-5" /></Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Shopping List</h1>
                    <p className="text-sm text-muted-foreground font-medium">Coordinate your ecosystem purchases.</p>
                </div>
            </header>

            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-primary/5 p-8 border-b">
                    <form onSubmit={handleAdd} className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">New Entry</Label>
                            <div className="flex gap-2">
                                <Input 
                                    value={newItem} 
                                    onChange={e => setNewItem(e.target.value)} 
                                    placeholder="e.g. 2kg Rice or iPhone Cable" 
                                    className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                                <Button type="submit" size="icon" className="h-12 w-12 rounded-xl shadow-lg" disabled={!newItem.trim()}>
                                    <Plus className="h-6 w-6" />
                                </Button>
                            </div>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSelectedCat(cat)}
                                    className={cn(
                                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all flex-shrink-0 border",
                                        selectedCat === cat ? "bg-primary text-white border-primary shadow-md" : "bg-background text-muted-foreground border-transparent hover:border-primary/20"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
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
                                        <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-primary/20 text-primary mt-1">{item.category}</Badge>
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
                    <p className="text-sm font-black uppercase tracking-tighter text-primary">Real-time Sync Active</p>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">Your shopping nodes are synchronized across all devices. Share your list with collaborators by linking your account. 🌿</p>
                </div>
            </div>
        </div>
    );
}
