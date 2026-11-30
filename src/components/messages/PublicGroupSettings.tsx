"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
    ShieldAlert, 
    Link as LinkIcon, 
    Users, 
    Copy, 
    Check, 
    UserX, 
    MicOff, 
    MessageSquareOff,
    Zap,
    Globe,
    Lock
} from 'lucide-react';
import { useFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';
import { safeCopyToClipboard } from '@/lib/clipboard';

interface PublicGroupSettingsProps {
    convo: any;
}

/**
 * @fileOverview Settings node for Public Groups.
 * Manages moderation toggles, link sharing, and high-capacity participant logic.
 */
export function PublicGroupSettings({ convo }: PublicGroupSettingsProps) {
    const { firestore } = useFirebase() || {};
    const { toast } = useToast();
    
    const [copied, setCopied] = useState(false);
    const [onlyAdminsCanPost, setOnlyAdminsCanPost] = useState(convo.onlyAdminsCanPost || false);
    const [allowMemberInvites, setAllowMemberInvites] = useState(convo.allowMemberInvites ?? true);

    const groupLink = `jefis.app/g/${convo.id}`;

    const handleTogglePostPolicy = async (val: boolean) => {
        if (!firestore) return;
        setOnlyAdminsCanPost(val);
        audioManager.vibrate(20);
        try {
            await updateDoc(doc(firestore, 'chats', convo.id), {
                onlyAdminsCanPost: val,
                updatedAt: serverTimestamp()
            });
            toast({ title: val ? "Broadcasting Restricted" : "Open Discussion Active", description: val ? "Only admins can establish message nodes." : "All members can post." });
        } catch (e) {
            setOnlyAdminsCanPost(!val);
        }
    };

    const handleToggleInvitePolicy = async (val: boolean) => {
        if (!firestore) return;
        setAllowMemberInvites(val);
        audioManager.vibrate(20);
        try {
            await updateDoc(doc(firestore, 'chats', convo.id), {
                allowMemberInvites: val,
                updatedAt: serverTimestamp()
            });
            toast({ title: "Invite Protocol Updated" });
        } catch (e) {
            setAllowMemberInvites(!val);
        }
    };

    const handleCopyLink = async () => {
        const success = await safeCopyToClipboard(groupLink);
        if (success) {
            setCopied(true);
            audioManager.playSFX('pop');
            setTimeout(() => setCopied(false), 2000);
            toast({ title: "Link Cached! 🔗" });
        } else {
            toast({ variant: 'destructive', title: "Copy Failed" });
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* 1. Public Discovery Node */}
            <Card className="rounded-[2.5rem] bg-indigo-950 text-white border-none shadow-xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                    <Globe className="h-24 w-24" />
                </div>
                <CardHeader className="p-8 pb-4 relative z-10">
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Public Presence</CardTitle>
                    <CardDescription className="text-indigo-200">Broadcast your group to the ecosystem search nodes.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 pt-0 relative z-10 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-1">Group Share Node</p>
                            <p className="font-mono text-xs truncate opacity-80">{groupLink}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 shrink-0" onClick={handleCopyLink}>
                            {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* 2. Moderation Toggles */}
            <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">Moderation Protocol</h3>
                <Card className="rounded-[2rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between hover:bg-muted/10 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="h-11 w-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-inner">
                                    <MessageSquareOff className="h-5 w-5" />
                                </div>
                                <div>
                                    <Label className="font-bold">Admin-Only Broadcast</Label>
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold opacity-60 mt-0.5">Restrict non-admin posting</p>
                                </div>
                            </div>
                            <Switch checked={onlyAdminsCanPost} onCheckedChange={handleTogglePostPolicy} />
                        </div>

                        <div className="p-6 flex items-center justify-between hover:bg-muted/10 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
                                    <LinkIcon className="h-5 w-5" />
                                </div>
                                <div>
                                    <Label className="font-bold">Member Invites</Label>
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold opacity-60 mt-0.5">Allow members to share link</p>
                                </div>
                            </div>
                            <Switch checked={allowMemberInvites} onCheckedChange={handleToggleInvitePolicy} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* 3. Safety Controls */}
            <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">Safety Nodes</h3>
                <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" className="h-20 rounded-[1.8rem] flex-col gap-1.5 border-dashed border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                        <UserX className="h-5 w-5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Banned Members</span>
                    </Button>
                    <Button variant="outline" className="h-20 rounded-[1.8rem] flex-col gap-1.5 border-dashed border-amber-200 text-amber-600 hover:bg-amber-50 hover:text-amber-700">
                        <MicOff className="h-5 w-5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Muted Nodes</span>
                    </Button>
                </div>
            </div>

            {/* 4. Infrastructure Pulse */}
            <div className="p-6 rounded-[2.2rem] bg-muted/20 border-2 border-dashed flex items-start gap-4">
                <ShieldAlert className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <p className="text-xs font-black uppercase tracking-tighter">High-Capacity Protocol</p>
                    <p className="text-[10px] font-medium italic text-muted-foreground leading-relaxed">
                        "Public groups support up to 10,000 members. Automated re-indexing occurs every 500 members to maintain signal integrity."
                    </p>
                </div>
            </div>
        </div>
    );
}
