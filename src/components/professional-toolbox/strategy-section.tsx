"use client";

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, setDoc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Target, CheckCircle2, Circle, Plus, TrendingUp, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StrategySection({ convoId }: { convoId: string }) {
    const { firestore, user } = useFirebase();
    const [newGoal, setNewGoal] = useState('');
    const [activePhases, setActivePhases] = useState('weekly');

    const goalsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const colRef = collection(firestore, 'chats', convoId, 'professional_data', 'goals', 'records');
        return query(colRef, orderBy('createdAt', 'asc'));
    }, [firestore, convoId]);

    const { data: goals } = useCollection<any>(goalsQuery);

    const handleAddGoal = async () => {
        if (!newGoal.trim() || !firestore) return;
        const goalsRef = collection(firestore, 'chats', convoId, 'professional_data', 'goals', 'records');
        await setDoc(doc(goalsRef), {
            text: newGoal,
            phase: activePhases,
            completed: false,
            createdAt: serverTimestamp()
        });
        setNewGoal('');
    };

    const toggleGoal = async (id: string, current: boolean) => {
        if (!firestore) return;
        const goalsRef = collection(firestore, 'chats', convoId, 'professional_data', 'goals', 'records');
        await updateDoc(doc(goalsRef, id), { completed: !current });
    };

    return (
        <div className="p-6 space-y-8">
            <header className="space-y-2">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-primary" />
                    Strategic Goals
                </h3>
                <p className="text-xs text-muted-foreground font-medium italic">High-precision execution phases.</p>
            </header>

            <div className="flex gap-2 p-1 bg-muted rounded-xl">
                {['weekly', 'monthly', 'yearly'].map(p => (
                    <Button key={p} variant={activePhases === p ? 'default' : 'ghost'} size="sm" className="flex-1 rounded-lg capitalize" onClick={() => setActivePhases(p)}>{p}</Button>
                ))}
            </div>

            <div className="space-y-4">
                <div className="flex gap-2">
                    <Input value={newGoal} onChange={e => setNewGoal(e.target.value)} placeholder={`Add ${activePhases} objective...`} className="rounded-xl border-none bg-muted/50 h-12" />
                    <Button size="icon" className="h-12 w-12 rounded-xl" onClick={handleAddGoal}><Plus /></Button>
                </div>

                <div className="space-y-3">
                    {goals?.filter((g: any) => g.phase === activePhases).map((goal: any) => (
                        <Card key={goal.id} className={cn(
                            "rounded-2xl transition-all",
                            goal.completed ? "border-green-500/20 bg-green-500/5 opacity-60" : "border-primary/10"
                        )}>
                            <CardContent className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => toggleGoal(goal.id, goal.completed)}>
                                        {goal.completed ? <CheckCircle2 className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5 opacity-20" />}
                                    </button>
                                    <span className={cn("text-sm font-bold", goal.completed && "line-through")}>{goal.text}</span>
                                </div>
                                <TrendingUp className="h-4 w-4 opacity-10" />
                            </CardContent>
                        </Card>
                    ))}
                    {goals?.filter((g: any) => g.phase === activePhases).length === 0 && (
                        <p className="text-center py-10 opacity-20 italic text-xs">No active {activePhases} strategies.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
