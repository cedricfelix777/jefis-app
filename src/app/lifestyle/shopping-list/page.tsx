'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
    useFirebase, 
    useCollection, 
    useMemoFirebase, 
    addDocumentNonBlocking, 
    deleteDocumentNonBlocking, 
    updateDocumentNonBlocking 
} from '@/firebase';
import { collection, query, orderBy, where, doc, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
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
    BarChart3,
    Calendar,
    FolderPlus,
    ChevronRight,
    Clock,
    Bell,
    PlusCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { Progress } from '@/components/ui/progress';
import { audioManager } from '@/lib/audio-manager';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogFooter,
    DialogDescription 
} from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const CATEGORIES = ["Food", "Electronics", "Fashion", "Household", "Health", "Office", "Other"];
const PRIORITIES = [
    { label: "High", value: "high", color: "bg-red-500" },
    { label: "Medium", value: "medium", color: "bg-amber-500" },
    { label: "Low", value: "low", color: "bg-blue-500" }
];

/**
 * @fileOverview Refined Strategic Shopping List with Baskets & Scheduler Sync.
 * Features: Basket Folders, Estimated vs Actual Pricing, and Scheduler Bridges.
 */
export default function ShoppingListPage() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    
    // UI State
    const [newItem, setNewItem] = useState('');
    const [estPrice, setEstPrice] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [selectedCat, setSelectedCat] = useState('Food');
    const [priority, setPriority] = useState('medium');
    const [isBasketDialogOpen, setIsBasketDialogOpen] = useState(false);
    const [newBasketName, setNewBasketName] = useState('');
    const [selectedBasketId, setSelectedBasketId] = useState<string | null>(null);
    
    // Scheduler Bridge State
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [schedulingItem, setSchedulingItem] = useState<any>(null);
    const [scheduleDate, setScheduleDate] = useState('');
    const [scheduleTime, setScheduleTime] = useState('10:00');

    // 1. Fetch Baskets (Folders)
    const basketsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'lifestyle', 'shoppingBaskets');
    }, [user, firestore]);

    const { data: baskets, isLoading: basketsLoading } = useCollection<any>(
        basketsRef ? query(basketsRef, orderBy('createdAt', 'desc')) : null
    );

    // 2. Initial Basket Sync
    useEffect(() => {
        if (!selectedBasketId && baskets && baskets.length > 0) {
            setSelectedBasketId(baskets[0].id);
        }
    }, [baskets, selectedBasketId]);

    // 3. Fetch Items for selected Basket
    const itemsRef = useMemoFirebase(() => {
        if (!user || !firestore || !selectedBasketId) return null;
        return collection(firestore, 'users', user.uid, 'lifestyle', 'shoppingBaskets', selectedBasketId, 'items');
    }, [user, firestore, selectedBasketId]);

    const itemsQuery = useMemoFirebase(() => {
        if (!itemsRef) return null;
        return query(itemsRef, orderBy('createdAt', 'desc'));
    }, [itemsRef]);

    const { data: items, isLoading: itemsLoading } = useCollection<any>(itemsQuery);

    const handleAddBasket = async () => {
        if (!newBasketName.trim() || !basketsRef) return;
        const res = await addDocumentNonBlocking(basketsRef, {
            name: newBasketName.trim(),
            createdAt: serverTimestamp(),
            itemCount: 0
        });
        if (res) setSelectedBasketId(res.id);
        setNewBasketName('');
        setIsBasketDialogOpen(false);
        toast({ title: "Basket Deployed! 🧺" });
    };

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItem.trim() || !itemsRef) return;

        audioManager.vibrate(30);
        try {
            await addDocumentNonBlocking(itemsRef, {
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

    const handleScheduleBridge = async () => {
        if (!user || !firestore || !schedulingItem || !scheduleDate) return;
        
        audioManager.vibrate(50);
        try {
            const taskRef = collection(firestore, 'users', user.uid, 'tasks');
            const [hours, minutes] = scheduleTime.split(':').map(Number);
            const dateObj = new Date(scheduleDate);
            dateObj.setHours(hours, minutes, 0, 0);

            await addDocumentNonBlocking(taskRef, {
                title: `Procure: ${schedulingItem.text}`,
                time: scheduleTime,
                date: Timestamp.fromDate(dateObj),
                reminderLeadTime: "15",
                reminderType: "notification",
                reminderCount: "1",
                reminderInterval: "1",
                createdAt: serverTimestamp()
            });

            toast({ title: "Reminder Synced! 🗓️", description: "Scheduled in your Jefis Timeline." });
            setIsScheduleOpen(false);
            setSchedulingItem(null);
        } catch (e) {
            toast({ variant: 'destructive', title: "Schedule Failed" });
        }
    };

    const stats = useMemo(() => {
        if (!items) return { estimated: 0, actual: 0, savings: 0, progress: 0 };
        const estimated = items.reduce((sum: number, i: any) => sum + (i.estimatedPrice || 0), 0);
        const actual = items.reduce((sum: number, i: any) => sum + (i.completed ? (i.actualPrice || i.estimatedPrice) : 0), 0);
        const completedCount = items.filter((i: any) => i.completed).length;
        const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;
        
        return { estimated, actual, savings: estimated - actual, progress };
    }, [items]);

    const toggleComplete = async (item: any) => {
        if (!itemsRef) return;
        audioManager.vibrate(20);
        const itemRef = doc(itemsRef, item.id);
        const nextState = !item.completed;
        updateDocumentNonBlocking(itemRef, { 
            completed: nextState,
            actualPrice: nextState ? (item.actualPrice || item.estimatedPrice) : 0
        });
    };

    const handleDeleteItem = async (id: string) => {
        if (!itemsRef) return;
        audioManager.vibrate(10);
        deleteDocumentNonBlocking(doc(itemsRef, id));
    };

    if (basketsLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-10 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-muted/20"><ArrowLeft className="h-5 w-5" /></Button>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Shopping Hub</h1>
                        <p className="text-sm text-muted-foreground font-medium mt-1 uppercase tracking-widest opacity-60">Strategic Baskets & Reminders</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <StatNode label="Total Node Est." value={stats.estimated} />
                    <div className="h-8 w-px bg-muted" />
                    <StatNode label="Actual Spent" value={stats.actual} color="text-primary" />
                </div>
            </header>

            {/* Basket Selection Node */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                        <ShoppingBag className="h-3 w-3 text-primary" /> Procurement Baskets
                    </h3>
                    <Dialog open={isBasketDialogOpen} onOpenChange={setIsBasketDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="default" size="sm" className="h-9 rounded-full gap-2 bg-primary font-black uppercase text-[10px] shadow-lg shadow-primary/20 transition-transform active:scale-95">
                                <FolderPlus className="h-4 w-4" /> New Basket
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-[2.5rem] p-8 border-none shadow-2xl bg-card">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Initialize Basket</DialogTitle>
                                <DialogDescription>Name your procurement folder (e.g. Monthly Home, Dec Office).</DialogDescription>
                            </DialogHeader>
                            <div className="py-6 space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Basket Identity</Label>
                                <Input value={newBasketName} onChange={e => setNewBasketName(e.target.value)} placeholder="e.g. Monthly Groceries" className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" />
                            </div>
                            <DialogFooter>
                                <Button onClick={handleAddBasket} className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl">Establish Node</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex gap-3 pb-4">
                        {baskets?.map(b => (
                            <button
                                key={b.id}
                                onClick={() => setSelectedBasketId(b.id)}
                                className={cn(
                                    "px-6 py-3 rounded-full text-xs font-black uppercase italic tracking-tighter transition-all border-2",
                                    selectedBasketId === b.id 
                                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105" 
                                        : "bg-muted/30 text-muted-foreground border-transparent hover:bg-muted/50"
                                )}
                            >
                                {b.name}
                            </button>
                        ))}
                        {(!baskets || baskets.length === 0) && (
                            <div className="px-6 py-3 rounded-full bg-muted/20 border-2 border-dashed border-muted text-[10px] font-bold uppercase opacity-30">No baskets archived</div>
                        )}
                    </div>
                    <ScrollBar orientation="horizontal" className="hidden" />
                </ScrollArea>
            </div>

            {selectedBasketId ? (
                <>
                    <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                        <CardHeader className="bg-primary/5 p-8 border-b">
                            <form onSubmit={handleAddItem} className="space-y-6">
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
                                                <SelectTrigger className="h-12 rounded-xl border-none bg-muted/30 shadow-inner font-bold"><SelectValue placeholder="Select" /></SelectTrigger>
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
                                    <Plus className="h-6 w-6 mr-2" /> Add to {baskets?.find(b => b.id === selectedBasketId)?.name || 'List'}
                                </Button>
                            </form>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-muted/50">
                                {itemsLoading ? (
                                    <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary opacity-20" /></div>
                                ) : items?.map(item => {
                                    const diff = (item.estimatedPrice || 0) - (item.actualPrice || 0);
                                    const isOverBudget = diff < 0 && item.completed;
                                    const priorityColor = PRIORITIES.find(p => p.value === item.priority)?.color || 'bg-muted';

                                    return (
                                        <div key={item.id} className={cn(
                                            "flex flex-col p-6 transition-all group animate-in slide-in-from-left-2",
                                            item.completed ? "bg-muted/10 opacity-70" : "hover:bg-muted/5"
                                        )}>
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-4 flex-1">
                                                    <button onClick={() => toggleComplete(item)} className="mt-1">
                                                        {item.completed ? <CheckCircle2 className="h-7 w-7 text-green-500 animate-in zoom-in" /> : <Circle className="h-7 w-7 opacity-20" />}
                                                    </button>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <div className={cn("h-1.5 w-1.5 rounded-full", priorityColor)} />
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
                                                <div className="flex items-center gap-2">
                                                    <Button variant="ghost" size="icon" className="rounded-full text-primary hover:bg-primary/5" onClick={() => { setSchedulingItem(item); setIsScheduleOpen(true); }}>
                                                        <Calendar className="h-5 w-5" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteItem(item.id)}>
                                                        <Trash2 className="h-5 w-5" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="mt-4 ml-11 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-dashed">
                                                <div className="flex items-center gap-3">
                                                    <Label className="text-[9px] font-black uppercase opacity-40">Actual Value:</Label>
                                                    <Input 
                                                        type="number" 
                                                        placeholder={item.estimatedPrice?.toString()}
                                                        value={item.actualPrice || ''}
                                                        onChange={(e) => {
                                                            if (!itemsRef) return;
                                                            const itemRef = doc(itemsRef, item.id);
                                                            updateDocumentNonBlocking(itemRef, { actualPrice: parseFloat(e.target.value) || 0 });
                                                        }}
                                                        className="h-9 w-32 rounded-lg bg-background border-muted text-xs font-bold shadow-sm"
                                                    />
                                                </div>

                                                {item.completed && item.actualPrice > 0 && (
                                                    <div className={cn(
                                                        "flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase",
                                                        isOverBudget ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-600 border-green-100"
                                                    )}>
                                                        {isOverBudget ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                                        {isOverBudget ? 'Over Budget:' : 'Savings:'} {Math.abs(diff).toLocaleString()} TZS
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                                {(!items || items.length === 0) && !itemsLoading && (
                                    <div className="py-40 text-center opacity-30 italic flex flex-col items-center gap-4">
                                        <ShoppingBag className="h-16 w-16 mb-2" />
                                        <div className="space-y-1">
                                            <p className="font-black italic uppercase text-xl tracking-tighter">Basket Silent</p>
                                            <p className="text-xs uppercase font-bold tracking-widest">Establish your first procurement node in this basket.</p>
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
                                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Procurement Audit</p>
                                </div>
                                <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Basket Efficiency</h4>
                                <div className="pt-2">
                                    <p className={cn(
                                        "text-4xl font-black italic tracking-tighter",
                                        stats.savings >= 0 ? "text-green-400" : "text-red-400"
                                    )}>
                                        {stats.savings >= 0 ? '+' : ''}{stats.savings.toLocaleString()} TZS
                                    </p>
                                    <p className="text-[9px] font-bold uppercase opacity-40 mt-1">Variance from Estimates</p>
                                </div>
                            </div>
                        </Card>

                        <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-primary/5 p-8 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-primary">
                                    <Zap className="h-5 w-5 fill-current animate-pulse" />
                                    <h4 className="font-black italic uppercase tracking-tighter text-sm">Scheduler Bridge</h4>
                                </div>
                                <p className="text-xs text-muted-foreground font-medium leading-relaxed italic">
                                    "Tap the calendar icon on any item to set a timed procurement reminder. This synchronizes with your global Jefis Scheduler node." 🌿
                                </p>
                            </div>
                        </Card>
                    </div>
                </>
            ) : (
                <div className="py-24 text-center bg-muted/20 rounded-[3rem] border-4 border-dashed opacity-40 flex flex-col items-center gap-8 px-6">
                    <ShoppingBag className="h-20 w-20 opacity-20" />
                    <div className="space-y-2">
                        <h3 className="text-3xl font-black italic uppercase tracking-tighter">No Active Basket</h3>
                        <p className="text-sm font-medium italic max-w-sm mx-auto">Establish your shopping coordinates by creating or selecting a basket node.</p>
                    </div>
                    <Button 
                        size="lg" 
                        onClick={() => setIsBasketDialogOpen(true)}
                        className="rounded-full h-16 px-10 font-black uppercase italic tracking-widest shadow-2xl bg-primary animate-pulse"
                    >
                        <PlusCircle className="mr-2 h-6 w-6" /> Initialize Your First Basket
                    </Button>
                </div>
            )}

            {/* Scheduler Bridge Dialog */}
            <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
                <DialogContent className="rounded-[2.5rem] p-8 border-none shadow-2xl bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <Clock className="h-8 w-8 text-primary" />
                            Schedule Reminder
                        </DialogTitle>
                        <DialogDescription className="text-sm italic">Establish a timed notification for procurement.</DialogDescription>
                    </DialogHeader>
                    <div className="py-8 space-y-6">
                        <div className="p-4 rounded-2xl bg-muted/30 border-2 border-dashed flex items-center justify-between">
                            <p className="font-bold text-lg italic">{schedulingItem?.text}</p>
                            <Badge className="bg-primary/20 text-primary border-none">Syncing...</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Reminder Date</Label>
                                <Input type="date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} className="h-12 rounded-xl" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Execution Time</Label>
                                <Input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} className="h-12 rounded-xl" />
                            </div>
                        </div>
                        <div className="bg-primary/5 p-4 rounded-xl flex items-start gap-3 border border-primary/10">
                            <Bell className="h-5 w-5 text-primary mt-0.5" />
                            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed italic">
                                "The ecosystem ticker will broadcast a gentle reminder 15 minutes before the scheduled procurement time."
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleScheduleBridge} disabled={!scheduleDate} className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest shadow-xl">Deploy Reminder</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function StatNode({ label, value, color }: { label: string, value: number, color?: string }) {
    return (
        <div className="text-right">
            <p className="text-[9px] font-black uppercase tracking-widest opacity-40 leading-none mb-1">{label}</p>
            <p className={cn("text-xl font-black italic tracking-tighter leading-none", color || "text-foreground")}>
                {value.toLocaleString()} <span className="text-[10px]">TZS</span>
            </p>
        </div>
    );
}
