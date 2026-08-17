'use client';

import React from 'react';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle,
    SheetDescription,
    SheetClose
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
    User, 
    LogOut, 
    UserPlus, 
    ShieldAlert, 
    ChevronRight, 
    Zap,
    Settings,
    MoreHorizontal,
    ShieldCheck
} from 'lucide-react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { audioManager } from '@/lib/audio-manager';
import Link from 'next/link';

interface ProfileQuickDrawerProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

/**
 * @fileOverview High-Fidelity Profile Quick-Menu.
 * Triggered by user avatar in the header. Handles identity switching and admin gates.
 */
export function ProfileQuickDrawer({ isOpen, onOpenChange }: ProfileQuickDrawerProps) {
    const { user, auth, firestore } = useFirebase() || {};
    const router = useRouter();

    const userDocRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: userData } = useDoc<any>(userDocRef);

    const isAdmin = userData?.role === 'admin' || userData?.role === 'moderator';

    const handleLogout = () => {
        audioManager.vibrate(20);
        auth?.signOut();
        onOpenChange(false);
        router.push('/');
    };

    const handleAddAccount = () => {
        audioManager.playSFX('pop');
        // Logic for account switcher would be implemented here
        onOpenChange(false);
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-[320px] p-0 border-l border-white/5 bg-background shadow-2xl z-[3000] flex flex-col">
                <div className="sr-only">
                    <SheetHeader>
                        <SheetTitle>Profile Menu</SheetTitle>
                        <SheetDescription>Quick access to account identity and system nodes.</SheetDescription>
                    </SheetHeader>
                </div>

                <div className="bg-primary/5 p-8 pb-10 border-b border-dashed border-primary/10 shrink-0">
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="relative">
                            <Avatar className="h-24 w-24 border-4 border-background shadow-2xl">
                                <AvatarImage src={user?.photoURL || ''} className="object-cover" />
                                <AvatarFallback className="text-3xl font-black italic uppercase bg-muted">
                                    {user?.displayName?.[0] || 'U'}
                                </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-1 -right-1 bg-primary p-2 rounded-xl shadow-lg border-2 border-background animate-pulse">
                                <Zap className="h-3 w-3 text-white fill-current" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-xl font-black italic uppercase tracking-tighter leading-none">
                                {user?.displayName || 'Jefis Member'}
                            </h3>
                            <p className="text-[10px] font-mono text-muted-foreground opacity-60">@{userData?.username || user?.uid?.substring(0, 8)}</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-8">
                    <section className="space-y-2">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Identity Nodes</p>
                        
                        {isAdmin && (
                            <SheetClose asChild>
                                <Link href="/admin" className="flex items-center gap-4 p-4 rounded-2xl transition-all hover:bg-red-50 text-red-600 group active:scale-95">
                                    <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                                        <ShieldAlert className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 text-left">
                                        <p className="text-sm font-black italic uppercase tracking-tighter leading-none">Admin Portal</p>
                                        <p className="text-[9px] font-bold uppercase opacity-60 mt-1">Command Center</p>
                                    </div>
                                    <ChevronRight className="h-4 w-4 opacity-20" />
                                </Link>
                            </SheetClose>
                        )}

                        <Button 
                            variant="ghost" 
                            className="w-full h-auto justify-start gap-4 p-4 rounded-2xl hover:bg-primary/5 group"
                            onClick={handleAddAccount}
                        >
                            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                <UserPlus className="h-5 w-5" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="text-sm font-black italic uppercase tracking-tighter leading-none">Add Account</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60 mt-1">Identity Switcher</p>
                            </div>
                        </Button>

                        <SheetClose asChild>
                            <Link href="/account/more" className="flex items-center gap-4 p-4 rounded-2xl transition-all hover:bg-muted group active:scale-95">
                                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                    <MoreHorizontal className="h-5 w-5" />
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="text-sm font-black italic uppercase tracking-tighter leading-none">More Details</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60 mt-1">Account Dashboard</p>
                                </div>
                                <ChevronRight className="h-4 w-4 opacity-20" />
                            </Link>
                        </SheetClose>
                    </section>

                    <section className="space-y-2">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Ecosystem</p>
                        <SheetClose asChild>
                            <Link href="/settings" className="flex items-center gap-4 p-4 rounded-2xl transition-all hover:bg-muted group">
                                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                                    <Settings className="h-5 w-5" />
                                </div>
                                <span className="text-sm font-black italic uppercase tracking-tighter">Configuration</span>
                            </Link>
                        </SheetClose>
                    </section>
                </div>

                <div className="p-6 border-t bg-muted/20 pb-10 space-y-4">
                    <Button 
                        variant="destructive" 
                        className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl gap-2 active:scale-95 transition-all"
                        onClick={handleLogout}
                    >
                        <LogOut className="h-4 w-4" /> Execute Sign Out
                    </Button>
                    <div className="flex items-center justify-center gap-2 opacity-20">
                        <ShieldCheck className="h-3 w-3" />
                        <span className="text-[7px] font-black uppercase tracking-[0.4em]">Protocol V2.5 Vault Node</span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
