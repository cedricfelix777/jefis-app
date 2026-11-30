"use client";

import React, { useState, useMemo } from 'react';
import { collection, query, where, orderBy, serverTimestamp, Timestamp, limit, doc, setDoc } from 'firebase/firestore';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { 
    X, 
    Briefcase, 
    Plus, 
    Search, 
    Clock, 
    ShieldCheck, 
    Loader2, 
    Zap, 
    Building, 
    Sparkles,
    Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle, 
    SheetTrigger,
    SheetDescription
} from '@/components/ui/sheet';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter 
} from '@/components/ui/dialog';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea } from '@/components/ui/scroll-area';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type JobScope = 'public' | 'national' | 'international';
type JobStatus = 'active' | 'filled' | 'closed';

interface JobPosting {
    id: string;
    title: string;
    companyName: string;
    scope: JobScope;
    status: JobStatus;
    salaryAmount: number;
    currency: string;
    expiresAt: Timestamp;
    applicantCount: number;
    eligibility: any;
}

export function JobPostingModule({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    const { firestore, user } = useFirebase() || {};
    const [view, setView] = useState<'feed' | 'create'>('feed');

    const jobsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'job_postings'),
            where('status', '==', 'active'),
            orderBy('expiresAt', 'asc'),
            limit(30)
        );
    }, [firestore]);

    const { data: jobs, isLoading } = useCollection<JobPosting>(jobsQuery);

    return (
        <Sheet open={isOpen} onOpenChange={(v) => !v && onClose()}>
            <SheetContent side="bottom" className="h-[95vh] rounded-t-[3rem] border-none p-0 overflow-hidden bg-background z-[3000]">
                <div className="flex flex-col h-full">
                    <header className="p-8 border-b bg-indigo-600 text-white shrink-0">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                    <Briefcase className="h-6 w-6" />
                                </div>
                                <div className="text-left">
                                    <SheetTitle className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none">Job Board</SheetTitle>
                                    <SheetDescription className="text-indigo-100/60 font-medium italic mt-1">Professional Talent Marketplace</SheetDescription>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/10" onClick={onClose}>
                                <X className="h-6 w-6" />
                            </Button>
                        </div>
                    </header>

                    <div className="flex-1 overflow-hidden p-8">
                        {isLoading ? (
                            <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin h-10 w-10" /></div>
                        ) : (
                            <ScrollArea className="h-full">
                                <div className="grid gap-6">
                                    {jobs?.map(job => (
                                        <Card key={job.id} className="rounded-3xl border-2">
                                            <CardContent className="p-8 space-y-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 bg-indigo-50 flex items-center justify-center text-indigo-600 rounded-xl"><Building /></div>
                                                    <div>
                                                        <h3 className="text-xl font-bold">{job.title}</h3>
                                                        <p className="text-sm opacity-60 uppercase font-black">{job.companyName}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </ScrollArea>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function TabBtn({ active, label, onClick, isPrimary = false }: any) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "flex-1 h-10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                active ? "bg-white text-indigo-600" : "text-white/60 hover:text-white"
            )}
        >
            {label}
        </button>
    );
}
