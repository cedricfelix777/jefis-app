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
import { 
    LogOut, 
    ChevronRight, 
    Zap,
    Settings,
    Bookmark,
    Palette,
    Languages,
    Shield,
    Sparkles,
    LayoutGrid,
    ShieldCheck,
    ShieldAlert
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
 * @fileOverview High-Fidelity Jefis Global Navigation Hub.
 * Hardened to match Spec 33: Command Center logic and styling.
 * FIXED: Resolved ScrollArea reference error.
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
        router.push('/login');
    };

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
                        <SheetTitle>Navigation Hub</SheetTitle>
                        <SheetDescription>Command Center utility nodes.</SheetDescription>
                    </SheetHeader>
                </div>

                {/* HEADER: Identity Pulse */}
                <div className="bg-primary p-8 pb-10 text-white shrink-0 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                        <Zap className="h-32 w-32" />
                    </div>
                    
                    <div className="flex flex-col items-center text-center gap-4 relative z-10">
                        <div className="relative group">
                            <Avatar className="h-24 w-24 border-4 border-white/20 shadow-2xl transition-transform group-hover:scale-105">
                                <AvatarImage src={user?.photoURL || ''} className="object-cover" />
                                <AvatarFallback className="text-3xl font-black italic uppercase bg-white/10">
                                    {user?.displayName?.[0] || 'U'}
                                </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-1 -right-1 bg-white p-2 rounded-xl shadow-lg border-2 border-primary animate-pulse">
                                <ShieldCheck className="h-3 w-3 text-primary fill-current" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none">
                                {user?.displayName || 'Jefis Member'}
                            </h3>
                            <p className="text-[10px] font-mono opacity-60">ID: {user?.uid?.substring(0, 12)}</p>
                        </div>
                    </div>
                </div>

                {/* ITEMS: Command Center Nodes */}
                <ScrollArea className="flex-1">
                    <div className="p-4 space-y-8">
                        <section className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Core Ecosystem</p>
                            
                            <NavButton 
                                icon={<LayoutGrid className="h-5 w-5" />} 
                                label="Ecosystem Feed" 
                                desc="Broadcasting system updates"
                                onClick={() => handleAction('/feeds')}
                            />

                            <NavButton 
                                icon={<Bookmark className="h-5 w-5" />} 
                                label="Saved Archives" 
                                desc="Vaulted listings & posts"
                                onClick={() => handleAction('/saved')}
                            />
                        </section>

                        <Separator className="opacity-20" />

                        <section className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Preferences</p>
                            
                            <NavButton 
                                icon={<Languages className="h-5 w-5" />} 
                                label="Translation" 
                                desc="Real-time localization node"
                                onClick={() => handleAction('/translate')}
                            />

                            <NavButton 
                                icon={<Palette className="h-5 w-5" />} 
                                label="Appearance" 
                                desc="Theme engine & font scale"
                                onClick={() => handleAction('/settings')}
                            />
                        </section>

                        <Separator className="opacity-20" />

                        <section className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Security & Management</p>
                            
                            {isAdmin && (
                                <NavButton 
                                    icon={<ShieldAlert className="h-5 w-5" />} 
                                    label="Admin Center" 
                                    desc="Command center analytics"
                                    onClick={() => handleAction('/admin')}
                                    className="bg-red-50/50 text-red-600 border-red-100 hover:bg-red-100"
                                    iconBg="bg-red-100"
                                />
                            )}

                            <NavButton 
                                icon={<Settings className="h-5 w-5" />} 
                                label="Configuration" 
                                desc="Global app settings"
                                onClick={() => handleAction('/settings')}
                            />

                            <NavButton 
                                icon={<Shield className="h-5 w-5" />} 
                                label="Privacy Center" 
                                desc="Visibility & data masks"
                                onClick={() => handleAction('/settings/privacy')}
                            />
                        </section>

                        <Separator className="opacity-20" />

                        <section className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 mb-2 opacity-50">Identity</p>
                            <NavButton 
                                icon={<Sparkles className="h-5 w-5" />} 
                                label="Edit My Vibe" 
                                desc="Personalization studio"
                                onClick={() => handleAction('/profile/edit')}
                                iconBg="bg-primary/10"
                                className="text-primary border-primary/10"
                            />
                        </section>
                    </div>
                </ScrollArea>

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
                        <span className="text-[7px] font-black uppercase tracking-[0.4em]">Protocol V2.5 Central Hub</span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function NavButton({ icon, label, desc, onClick, className, iconBg }: any) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-4 p-4 rounded-2xl transition-all hover:bg-muted active:scale-[0.98] group border-2 border-transparent",
                className
            )}
        >
            <div className={cn(
                "h-11 w-11 rounded-xl bg-background flex items-center justify-center shadow-sm group-hover:shadow-md transition-all shrink-0",
                iconBg
            )}>
                {icon}
            </div>
            <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-black italic uppercase tracking-tighter leading-none">{label}</p>
                <p className="text-[9px] font-bold uppercase opacity-40 mt-1 truncate tracking-widest">{desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 opacity-10 group-hover:opacity-100 transition-opacity" />
        </button>
    );
}
