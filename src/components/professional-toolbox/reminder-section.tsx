'use client';

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Bell, Plus, Trash2, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export function ReminderSection({ convoId }: { convoId: string }) {
    const { firestore, user } = useFirebase();
    const [text, setText] = useState('');
    const [time, setTime] = useState('');

    const reminderRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'chats', convoId, 'professional_data', 'reminders', 'records');
    }, [firestore, convoId]);

    const { data: reminders } = useCollection<any>(query(reminderRef!, orderBy('createdAt', 'desc')));

    const handleAdd = async () => {
        if (!text.trim() || !time || !reminderRef) return;
        await setDoc(doc(reminderRef), {
            text,
            scheduledTime: time,
            creatorId: user?.uid,
            creatorName: user?.displayName,
            createdAt: serverTimestamp(),
            status: 'pending'
        });
        setText('');
        setTime('');
    };

    return (
        <div className="p-6 space-y-8">
            <header className="space-y-1">
                <h3 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                    <Bell className="h-6 w-6 text-primary" /> Team Alerts
                </h3>
                <p className="text-[10px] font-black uppercase opacity-40 tracking-widest">Global Group Reminders</p>
            </header>

            <div className="space-y-4 bg-muted/30 p-5 rounded-[2rem] border-2 border-dashed">
                <Input value={text} onChange={e => setText(e.target.value)} placeholder="What needs remembering?" className="rounded-xl" />
                <div className="flex gap-2">
                    <Input type="datetime-local" value={time} onChange={e => setTime(e.target.value)} className="rounded-xl flex-1 font-mono text-xs" />
                    <Button className="rounded-xl gap-2 px-6" onClick={handleAdd}><Plus className="h-4 w-4" /> Add</Button>
                </div>
            </div>

            <div className="space-y-3">
                {reminders?.map((r: any) => (
                    <Card key={r.id} className="rounded-2xl border-primary/10 shadow-sm group">
                        <CardContent className="p-4 flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-1">
                                <p className="text-sm font-bold leading-tight">{r.text}</p>
                                <div className="flex items-center gap-3 text-[10px] font-black uppercase opacity-40">
                                    <span className="flex items-center gap-1"><Clock className="h-3 w-3"/> {format(new Date(r.scheduledTime), 'p')}</span>
                                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3"/> {format(new Date(r.scheduledTime), 'MMM dd')}</span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteDoc(doc(reminderRef!, r.id))}><Trash2 className="h-4 w-4" /></Button>
                        </CardContent>
                    </Card>
                ))}
                {(!reminders || reminders.length === 0) && (
                    <div className="py-20 text-center opacity-20 italic text-xs">No pending team alerts.</div>
                )}
            </div>
        </div>
    );
}
