"use client";

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, setDoc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, History, Clock, CheckCircle2, FileEdit, Users, ShieldCheck, User } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AttendanceSection } from './attendance-section';
import { useToast } from '@/hooks/use-toast';

export function AgendaSection({ convoId }: { convoId: string }) {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [view, setView] = useState<'current' | 'history' | 'attendance'>('current');
    const [isCreating, setIsCreating] = useState(false);

    const convoRef = useMemoFirebase(() => (firestore ? doc(firestore, 'chats', convoId) : null), [firestore, convoId]);
    const { data: convo } = useDoc<any>(convoRef);
    const isAdmin = convo?.admins?.includes(user?.uid);

    const agendaQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const colRef = collection(firestore, 'chats', convoId, 'professional_data', 'agendas', 'records');
        return query(colRef, orderBy('createdAt', 'desc'));
    }, [firestore, convoId]);

    const { data: agendas, isLoading } = useCollection<any>(agendaQuery);

    const handleCreateAgenda = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore) return;
        const agendaRef = collection(firestore, 'chats', convoId, 'professional_data', 'agendas', 'records');
        const formData = new FormData(e.currentTarget);
        
        const newRecord = {
            title: formData.get('title'),
            items: formData.get('items'),
            minutes: '',
            attendees: [],
            createdAt: serverTimestamp(),
            status: 'pending',
            creatorId: user.uid,
            creatorName: user.displayName || 'Contributor'
        };

        await setDoc(doc(agendaRef), newRecord);
        setIsCreating(false);
        toast({ title: "Agenda Logged", description: "Waiting for admin validation." });
    };

    const handleApprove = async (id: string) => {
        if (!isAdmin || !firestore) return;
        const recordRef = doc(firestore, 'chats', convoId, 'professional_data', 'agendas', 'records', id);
        await updateDoc(recordRef, {
            status: 'approved',
            approverId: user?.uid,
            approverName: user?.displayName || 'Admin',
            approvedAt: serverTimestamp()
        });
        toast({ title: "Agenda Verified ✨" });
    };

    return (
        <div className="h-full flex flex-col">
            <div className="flex p-4 gap-2 border-b bg-muted/20">
                <Button variant={view === 'current' ? 'default' : 'ghost'} size="sm" className="rounded-full flex-1" onClick={() => setView('current')}>Current</Button>
                <Button variant={view === 'attendance' ? 'default' : 'ghost'} size="sm" className="rounded-full flex-1" onClick={() => setView('attendance')}>Roll Call</Button>
                <Button variant={view === 'history' ? 'default' : 'ghost'} size="sm" className="rounded-full flex-1" onClick={() => setView('history')}>Previous</Button>
            </div>

            <ScrollArea className="flex-1 p-6">
                {view === 'current' && (
                    <div className="space-y-6">
                        {isCreating ? (
                            <form onSubmit={handleCreateAgenda} className="space-y-4 animate-in slide-in-from-top-2">
                                <Input name="title" placeholder="Meeting Objective" required className="font-bold h-12 rounded-xl" />
                                <Textarea name="items" placeholder="Points to discuss (one per line)..." className="min-h-[200px] rounded-xl" />
                                <div className="flex gap-2">
                                    <Button type="submit" className="flex-1 rounded-xl">Post Entry</Button>
                                    <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="flex-1 rounded-xl">Cancel</Button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <div className="flex justify-between items-center">
                                    <h3 className="font-black italic uppercase tracking-tighter text-xl">Active Agenda</h3>
                                    <Button size="sm" className="rounded-full gap-2" onClick={() => setIsCreating(true)}><Plus className="h-4 w-4" /> Start New</Button>
                                </div>
                                {agendas?.[0] ? (
                                    <Card className={cn(
                                        "rounded-3xl border-2 shadow-xl overflow-hidden",
                                        agendas[0].status === 'pending' ? "border-amber-500/20 bg-amber-50/5" : "border-primary/20"
                                    )}>
                                        <CardHeader className="bg-primary/5 space-y-4">
                                            <div className="flex justify-between items-start">
                                                <div className="space-y-1">
                                                    <CardTitle className="text-lg">{agendas[0].title}</CardTitle>
                                                    <p className="text-[10px] font-black uppercase opacity-40">Posted {format(agendas[0].createdAt?.toDate() || new Date(), 'PPP')}</p>
                                                </div>
                                                {isAdmin && agendas[0].status === 'pending' && (
                                                    <Button size="sm" className="rounded-xl gap-2 bg-green-600 hover:bg-green-700" onClick={() => handleApprove(agendas[0].id)}>
                                                        <CheckCircle2 className="h-4 w-4" /> Verify
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                <div className="flex items-center gap-1.5 bg-background border px-2 py-1 rounded-full text-[9px] font-bold">
                                                    <User className="h-3 w-3" /> Contributor: {agendas[0].creatorName}
                                                </div>
                                                {agendas[0].status === 'approved' && (
                                                    <div className="flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-100 px-2 py-1 rounded-full text-[9px] font-black">
                                                        <ShieldCheck className="h-3 w-3" /> Verified by {agendas[0].approverName}
                                                    </div>
                                                )}
                                                {agendas[0].status === 'pending' && (
                                                    <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-100 px-2 py-1 rounded-full text-[9px] font-black">
                                                        <Clock className="h-3 w-3" /> Pending Audit
                                                    </div>
                                                )}
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-6 space-y-4">
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-black uppercase text-primary">Discussion Points</p>
                                                <pre className="text-sm font-medium whitespace-pre-wrap leading-relaxed">{agendas[0].items}</pre>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <div className="py-20 text-center opacity-30 italic">No agenda currently set.</div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {view === 'attendance' && <AttendanceSection convoId={convoId} agendaId={agendas?.[0]?.id} />}

                {view === 'history' && (
                    <div className="space-y-4">
                        {agendas?.slice(1).map((a: any) => (
                            <Card key={a.id} className="rounded-2xl hover:bg-muted/30 transition-colors cursor-pointer border-dashed">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-bold">{a.title}</p>
                                        <div className="flex gap-2 items-center mt-1">
                                            <p className="text-[10px] opacity-40 uppercase font-black">{format(a.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}</p>
                                            <span className={cn(
                                                "text-[8px] px-1.5 py-0.5 rounded font-black uppercase",
                                                a.status === 'approved' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                            )}>{a.status}</span>
                                        </div>
                                    </div>
                                    <History className="h-4 w-4 opacity-20" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </ScrollArea>
        </div>
    );
}
