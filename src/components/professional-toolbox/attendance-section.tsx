"use client";

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, CheckCircle2, UserPlus, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

export function AttendanceSection({ convoId, agendaId }: { convoId: string, agendaId?: string }) {
    const { firestore, user } = useFirebase();
    const [manualName, setManualName] = useState('');

    const attendanceRef = useMemoFirebase(() => {
        if (!firestore || !agendaId) return null;
        return collection(firestore, 'chats', convoId, 'professional_data', 'agendas', 'records', agendaId, 'attendance');
    }, [firestore, convoId, agendaId]);

    const { data: attendees } = useCollection<any>(attendanceRef!);

    const handleCheckIn = async () => {
        if (!user || !attendanceRef) return;
        await setDoc(doc(attendanceRef, user.uid), {
            name: user.displayName,
            avatar: user.photoURL,
            type: 'online',
            timestamp: serverTimestamp()
        });
    };

    const handleManualAdd = async () => {
        if (!manualName.trim() || !attendanceRef) return;
        await setDoc(doc(attendanceRef), {
            name: manualName,
            type: 'manual',
            timestamp: serverTimestamp()
        });
        setManualName('');
    };

    if (!agendaId) return <div className="py-20 text-center opacity-30 italic">Open an active agenda to track attendance.</div>;

    return (
        <div className="space-y-8 animate-in fade-in">
            <header className="flex justify-between items-center">
                <h3 className="font-black italic uppercase tracking-tighter text-xl flex items-center gap-2">
                    <Users className="h-5 w-5" /> Roll Call
                </h3>
                <Button size="sm" variant="outline" className="rounded-full gap-2 border-primary/20" onClick={handleCheckIn}>
                    <CheckCircle2 className="h-4 w-4" /> I'm Participating
                </Button>
            </header>

            <div className="grid gap-3">
                {attendees?.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between p-3 bg-muted/40 rounded-2xl border">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={a.avatar} />
                                <AvatarFallback>{a.name ? a.name[0] : 'U'}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-sm font-bold">{a.name}</p>
                                <p className="text-[8px] uppercase font-black opacity-40">{a.type === 'online' ? 'System Check-in' : 'Manual Entry'}</p>
                            </div>
                        </div>
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                    </div>
                ))}
                {(!attendees || attendees.length === 0) && (
                    <div className="py-10 text-center opacity-20 italic text-xs">Awaiting participants...</div>
                )}
            </div>

            <div className="space-y-3 pt-6 border-t">
                <p className="text-[10px] font-black uppercase opacity-40 ml-1">Add Offline Participant</p>
                <div className="flex gap-2">
                    <Input value={manualName} onChange={e => setManualName(e.target.value)} placeholder="Member Name..." className="rounded-xl border-none bg-muted/50" />
                    <Button size="icon" className="rounded-xl shrink-0" onClick={handleManualAdd}><UserPlus className="h-4 w-4" /></Button>
                </div>
            </div>
        </div>
    );
}
