'use client';

import React from 'react';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle,
    SheetDescription
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { 
    LogOut, 
    ChevronRight, 
    Zap,
    User,
    Wallet,
    Package,
    ShieldAlert,
    ShieldCheck,
    CreditCard,
    ArrowRightLeft,
    UserPlus,
    UserCircle
} from 'lucide-react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

interface ProfileQuickDrawerProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

/**
 * @fileOverview High-Fidelity Jefis Account Hub.
 * Hosts all member-specific coordinates: Wallet, Logistics, and Session management.
 */
export function ProfileQuickDrawer({ isOpen, onOpenChange }: ProfileQuickDrawerProps) {
    const { user, auth, firestore } = useFirebase() || {};
    const router = useRouter();

    const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: profile } = useDoc<any>(userRef);

    const handleAction = (href: string) => {
        audioManager.playSFX('click');
        onOpenChange(false);
        router.push(href);
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-[85vw] max-w-[380px] p-0 border-l border-white/5 bg-background shadow-2xl z-[3000] flex flex-col">
                <div className="sr-only">
                    <SheetHeader>
                        <SheetTitle>Account Hub</SheetTitle>
                        <SheetDescription>Identity and asset management node.</SheetDescription>
                    </SheetHeader>
                </div>

                <div className="bg-slate-950 p-8 pb-10 text-white shrink-0 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                        <UserCircle className="h-32 w-32" />
                    </div>
                    
                    <div className="flex flex-col items-center text-center gap-4 relative z-10">
                        <Avatar className="h-24 w-24 border-4 border-primary/20 shadow-2xl">
                            <AvatarImage src={user?.photoURL || ''} className="object-cover" />
                            <AvatarFallback className="text-3xl font-black italic bg-white/10">{user?.displayName?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none">{user?.displayName || 'Jefis Member'}</h3>
                            <p className="text-[9px] font-black uppercase text-primary tracking-[0.2em]">{profile?.role || 'Verified Member'}</p>
                        </div>
                    </div>
                </div>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">
                        {/* WALLET NODE */}
                        <Card className="rounded-3xl border-none shadow-lg bg-indigo-950 text-white p-6 relative overflow-hidden group active:scale-95 transition-all cursor-pointer" onClick={() => handleAction('/account/more')}>
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Wallet className="h-16 w-16" /></div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-1">Jefis Wallet</p>
                            <p className="text-3xl font-black italic tracking-tighter text-primary leading-none">
                                {profile?.balance?.toLocaleString() || '0'} <span className="text-xs uppercase opacity-40">TZS</span>
                            </p>
                            <Button variant="secondary" size="sm" className="h-8 rounded-xl mt-4 font-black uppercase text-[9px] w-full">Open Vault <ChevronRight className="h-3 w-3 ml-1" /></Button>
                        </Card>

                        <section className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Identity Node</p>
                            <NavButton icon={<User className="h-5 w-5" />} label="My Account" desc="Edit public vibe & story" onClick={() => handleAction(`/profile/${user?.uid}`)} />
                            <NavButton icon={<Package className="h-5 w-5" />} label="My Logistics" desc="Track active deliveries" onClick={() => handleAction('/account/more')} />
                        </section>

                        <Separator className="opacity-20" />

                        <section className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Session Protocol</p>
                            <NavButton icon={<UserPlus className="h-5 w-5" />} label="Add Account" desc="Sync multiple identities" onClick={() => handleAction('/login')} />
                            {profile?.role === 'admin' && (
                                <NavButton icon={<ShieldAlert className="h-5 w-5" />} label="Admin Portal" desc="Ecosystem management" onClick={() => handleAction('/admin')} className="text-red-600 bg-red-50/50" />
                            )}
                        </section>
                    </div>
                </ScrollArea>

                <div className="p-6 border-t bg-muted/20 pb-10">
                    <Button variant="destructive" className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest gap-2 shadow-xl" onClick={() => auth?.signOut()} >
                        <LogOut className="h-4 w-4" /> Sign Out Node
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function NavButton({ icon, label, desc, onClick, className }: any) {
    return (
        <button onClick={onClick} className={cn("w-full flex items-center gap-4 p-4 rounded-2xl transition-all hover:bg-muted active:scale-[0.98] group", className)} >
            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm group-hover:shadow-md transition-all shrink-0">{icon}</div>
            <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-black italic uppercase tracking-tighter leading-none">{label}</p>
                <p className="text-[9px] font-bold uppercase opacity-40 mt-0.5 truncate">{desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 opacity-10 group-hover:opacity-100 transition-opacity" />
        </button>
    );
}
