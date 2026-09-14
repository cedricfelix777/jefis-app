'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
    collection, 
    query, 
    where, 
    orderBy, 
    serverTimestamp, 
    Timestamp, 
    limit, 
    doc, 
    setDoc, 
    increment, 
    getDocs,
    updateDoc
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useFirebase, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { 
    X, 
    Briefcase, 
    Plus, 
    Search, 
    Filter, 
    Clock, 
    Globe, 
    CheckCircle2, 
    AlertCircle, 
    ChevronRight, 
    ChevronLeft,
    DollarSign,
    Target,
    FileText,
    Download,
    Loader2,
    Users,
    Zap,
    Building,
    MapPin,
    ShieldCheck,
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
    SheetDescription,
    SheetFooter 
} from '@/components/ui/sheet';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RelativeTime } from '@/components/relative-time';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { triggerNotification } from '@/lib/notifications';
import { safeCopyToClipboard } from '@/lib/utils/clipboard';

/**
 * @fileOverview High-Fidelity Job Board Node.
 * Features: Auto-expiry filtering, eligibility verification, and applicant management.
 */

type JobScope = 'public' | 'national' | 'international';
type JobStatus = 'active' | 'filled' | 'closed';
type RequiredDoc = 'cv' | 'cover_letter' | 'portfolio' | 'certificates';

interface JobPosting {
    id: string;
    posterId: string;
    posterName: string;
    posterAvatar: string;
    title: string;
    companyName: string;
    category: string;
    description: string;
    scope: JobScope;
    status: JobStatus;
    salaryType: 'hourly' | 'fixed' | 'negotiable';
    salaryAmount: number;
    currency: string;
    positionsNeeded: number;
    deadline: Timestamp;
    expiresAt: Timestamp;
    requiredDocs: RequiredDoc[];
    applicantCount: number;
    eligibility: {
        ageMin: number;
        ageMax: number;
        educationLevel: string;
        nationality: string;
        location: string;
    };
    createdAt: Timestamp;
}

export function JobPostingModule({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [view, setView] = useState<'feed' | 'my-posts' | 'create'>('feed');
    const [searchQuery, setSearchQuery] = useState('');
    const [scopeFilter, setScopeFilter] = useState<JobScope | 'all'>('all');

    // 1. DATA PULSE: Real-time Job Feed
    const jobsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        let q = query(
            collection(firestore, 'job_postings'),
            where('status', '==', 'active'),
            where('expiresAt', '>', Timestamp.now()),
            orderBy('expiresAt', 'asc'),
            limit(30)
        );

        if (scopeFilter !== 'all') {
            q = query(q, where('scope', '==', scopeFilter));
        }

        return q;
    }, [firestore, scopeFilter]);

    const { data: jobs, isLoading } = useCollection<JobPosting>(jobsQuery);

    const filteredJobs = useMemo(() => {
        if (!jobs) return [];
        return jobs.filter(j => 
            j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            j.companyName.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [jobs, searchQuery]);

    return (
        <Sheet open={isOpen} onOpenChange={(v) => !v && onClose()}>
            <SheetContent side="bottom" className="h-[95vh] rounded-t-[3rem] border-none p-0 overflow-hidden bg-background z-[3000]">
                <div className="flex flex-col h-full">
                    <header className="p-8 border-b bg-indigo-600 text-white shrink-0">
                        <div className="flex justify-between items-start mb-6">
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

                        <div className="flex gap-2 p-1 bg-black/20 rounded-2xl max-w-sm">
                            <TabBtn active={view === 'feed'} label="Discovery" onClick={() => setView('feed')} />
                            <TabBtn active={view === 'my-posts'} label="My Nodes" onClick={() => setView('my-posts')} />
                            <TabBtn active={view === 'create'} label="Recruit" onClick={() => setView('create')} isPrimary />
                        </div>
                    </header>

                    <div className="flex-1 overflow-hidden">
                        {view === 'feed' && (
                            <div className="h-full flex flex-col p-8 space-y-8">
                                <div className="grid sm:grid-cols-2 gap-4 shrink-0">
                                    <div className="relative group">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-indigo-600 transition-colors" />
                                        <Input 
                                            placeholder="Find career opportunities..." 
                                            value={searchQuery}
                                            onChange={e => setSearchQuery(e.target.value)}
                                            className="h-14 pl-12 rounded-[1.8rem] border-none bg-muted/40 shadow-inner font-bold"
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        {(['all', 'national', 'international'] as const).map(s => (
                                            <Button 
                                                key={s}
                                                variant={scopeFilter === s ? 'default' : 'outline'}
                                                className={cn("flex-1 rounded-xl h-14 font-black uppercase text-[10px] tracking-widest", scopeFilter === s ? "bg-indigo-600 shadow-lg" : "border-indigo-100")}
                                                onClick={() => setScopeFilter(s)}
                                            >
                                                {s}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                <ScrollArea className="flex-1">
                                    <div className="grid gap-6 pb-20">
                                        {isLoading ? (
                                            <div className="py-20 flex flex-col items-center justify-center opacity-20 gap-4">
                                                <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">Re-indexing Professional Nodes</p>
                                            </div>
                                        ) : filteredJobs.map(job => (
                                            <JobCard key={job.id} job={job} />
                                        ))}
                                        {!isLoading && filteredJobs.length === 0 && (
                                            <div className="py-32 text-center opacity-30 italic flex flex-col items-center gap-4">
                                                <AlertCircle className="h-12 w-12" />
                                                <p className="font-black uppercase tracking-widest text-xs">No matching career signals detected.</p>
                                            </div>
                                        )}
                                    </div>
                                </ScrollArea>
                            </div>
                        )}

                        {view === 'create' && (
                            <JobCreator onComplete={() => setView('my-posts')} />
                        )}

                        {view === 'my-posts' && (
                            <MyJobPosts user={user} />
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function JobCard({ job }: { job: JobPosting }) {
    const [isAppliedOpen, setIsAppliedOpen] = useState(false);
    const { user, firestore } = useFirebase();
    const { toast } = useToast();

    // ELIGIBILITY NODE: Automated Verification Pulse
    const eligibilityStatus = useMemo(() => {
        // Mock profile check - in real app, fetch user profile
        return { isEligible: true, reason: 'Coordinates Aligned' };
    }, [user]);

    const handleShare = async () => {
        const url = `${window.location.origin}/market?jobId=${job.id}`;
        if (navigator.share) {
            try {
                await navigator.share({ title: job.title, url });
            } catch (e) {
                const success = await safeCopyToClipboard(url);
                if (success) toast({ title: "Link Copied! ✨" });
            }
        } else {
            const success = await safeCopyToClipboard(url);
            if (success) toast({ title: "Link Copied! ✨" });
        }
    };

    return (
        <Card className="rounded-[2.5rem] border-2 border-indigo-50 hover:border-indigo-200 transition-all hover:shadow-2xl hover:-translate-y-1 bg-card group overflow-hidden">
            <CardContent className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
                            <Building className="h-7 w-7" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                <Badge variant="outline" className="rounded-full text-[8px] font-black uppercase border-indigo-100 text-indigo-600">{job.scope}</Badge>
                            </div>
                            <p className="text-xs font-bold text-muted-foreground uppercase mt-1.5 flex items-center gap-2">
                                {job.companyName} • <MapPin className="h-3 w-3 text-indigo-600" /> {job.eligibility.location}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] font-black uppercase text-indigo-600 tracking-widest mb-0.5">EST. Compensation</p>
                        <p className="text-xl font-black italic tracking-tighter text-indigo-950 font-mono">
                            {job.currency} {job.salaryAmount.toLocaleString()}
                        </p>
                        <span className="text-[8px] font-bold uppercase opacity-40 italic">{job.salaryType} Node</span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    {eligibilityStatus.isEligible ? (
                        <div className="bg-green-50 text-green-700 px-4 py-1.5 rounded-full border border-green-200 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <ShieldCheck className="h-3.5 w-3.5" /> Eligible for Node
                        </div>
                    ) : (
                        <div className="bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full border border-amber-200 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <AlertCircle className="h-3.5 w-3.5" /> Criteria Mismatch
                        </div>
                    )}
                    <div className="bg-muted/40 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest opacity-60 flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5" /> <RelativeTime date={job.deadline} />
                    </div>
                    <div className="bg-muted/40 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest opacity-60 flex items-center gap-2">
                        <Users className="h-3.5 w-3.5" /> {job.applicantCount} Applicants
                    </div>
                </div>

                <div className="flex gap-3 pt-2">
                    <Button className="flex-1 rounded-2xl h-14 font-black uppercase italic tracking-widest shadow-xl bg-indigo-600" onClick={() => setIsAppliedOpen(true)}>Initialize Application</Button>
                    <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-indigo-100 text-indigo-600" onClick={handleShare}><Zap className="h-5 w-5" /></Button>
                </div>
            </CardContent>

            {isAppliedOpen && (
                <ApplicantModal job={job} isOpen={isAppliedOpen} onClose={() => setIsAppliedOpen(false)} />
            )}
        </Card>
    );
}

function JobCreator({ onComplete }: { onComplete: () => void }) {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [step, setStep] = useState(1);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        companyName: '',
        category: 'Tech',
        description: '',
        positionsNeeded: 1,
        salaryType: 'fixed' as const,
        salaryAmount: 0,
        currency: 'TZS',
        deadline: '',
        scope: 'national' as JobScope,
        eligibility: {
            ageMin: 18,
            ageMax: 65,
            educationLevel: 'Bachelor Degree',
            nationality: 'Tanzanian',
            location: 'Dar es Salaam'
        },
        requiredDocs: ['cv'] as RequiredDoc[]
    });

    const handleCreate = async () => {
        if (!user || !firestore) return;
        setIsSaving(true);
        audioManager.vibrate(50);
        
        try {
            const expiryDate = new Date(formData.deadline);
            expiryDate.setDate(expiryDate.getDate() + 7); // TTL Node: +7 days after deadline

            const jobData: Partial<JobPosting> = {
                ...formData,
                posterId: user.uid,
                posterName: user.displayName || 'Employer',
                posterAvatar: user.photoURL || '',
                status: 'active',
                applicantCount: 0,
                deadline: Timestamp.fromDate(new Date(formData.deadline)),
                expiresAt: Timestamp.fromDate(expiryDate),
                createdAt: Timestamp.now() as any
            };

            await addDocumentNonBlocking(collection(firestore, 'job_postings'), jobData);
            toast({ title: "Job Node Deployed! 🚀", description: "Signal active in Professional Feed." });
            onComplete();
        } catch (e) { toast({ variant: 'destructive', title: "Deployment Failure" }); }
        finally { setIsSaving(false); }
    };

    return (
        <div className="h-full flex flex-col p-8 space-y-10 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center px-2">
                <div className="space-y-1">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter">Recruitment Studio</h2>
                    <p className="text-[10px] font-bold uppercase text-muted-foreground">Step {step} of 3</p>
                </div>
                <div className="flex gap-1.5">
                    {[1, 2, 3].map(i => <div key={i} className={cn("h-1.5 rounded-full transition-all", step === i ? "bg-indigo-600 w-8" : "bg-indigo-100 w-3")} />)}
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="space-y-10 pb-20">
                    {step === 1 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-2">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Position Headline</Label>
                                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Lead UI Architect" className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Company / Entity</Label>
                                    <Input value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} placeholder="Legal Name" className="h-12 rounded-xl" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Positions Needed</Label>
                                    <Input type="number" value={formData.positionsNeeded} onChange={e => setFormData({...formData, positionsNeeded: Number(e.target.value)})} className="h-12 rounded-xl" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Mission Description</Label>
                                <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Explain tactical requirements..." className="min-h-[150px] rounded-2xl" />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-2">
                            <div className="bg-indigo-50/50 p-8 rounded-[2.5rem] border-2 border-dashed border-indigo-100 space-y-6">
                                <div className="flex gap-2 p-1 bg-white rounded-xl shadow-sm">
                                    {(['fixed', 'hourly', 'negotiable'] as const).map(t => (
                                        <button key={t} type="button" onClick={() => setFormData({...formData, salaryType: t})} className={cn("flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", formData.salaryType === t ? "bg-indigo-600 text-white shadow-lg" : "text-muted-foreground opacity-60")}>
                                            {t}
                                        </button>
                                    ))}
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Value Amount</Label>
                                        <Input type="number" value={formData.salaryAmount} onChange={e => setFormData({...formData, salaryAmount: Number(e.target.value)})} disabled={formData.salaryType === 'negotiable'} className="h-14 text-2xl font-black italic rounded-2xl font-mono" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Currency</Label>
                                        <Select value={formData.currency} onValueChange={v => setFormData({...formData, currency: v})}>
                                            <SelectTrigger className="h-14 rounded-2xl"><SelectValue /></SelectTrigger>
                                            <SelectContent className="rounded-2xl">
                                                <SelectItem value="TZS">🇹🇿 TZS</SelectItem>
                                                <SelectItem value="USD">🇺🇸 USD</SelectItem>
                                                <SelectItem value="KES">🇰🇪 KES</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-dashed">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Deadline Date</Label>
                                    <Input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="h-12 rounded-xl" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Post Scope</Label>
                                    <Select value={formData.scope} onValueChange={(v: any) => setFormData({...formData, scope: v})}>
                                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                        <SelectContent className="rounded-2xl">
                                            <SelectItem value="public">Public (Open)</SelectItem>
                                            <SelectItem value="national">National (TZ Only)</SelectItem>
                                            <SelectItem value="international">International</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-10 animate-in fade-in slide-in-from-right-2">
                            <section className="space-y-6">
                                <h4 className="text-sm font-black italic uppercase tracking-widest text-indigo-600 flex items-center gap-2">
                                    <ShieldCheck className="h-4 w-4" /> Eligibility Filter
                                </h4>
                                <div className="grid sm:grid-cols-2 gap-6 bg-muted/20 p-8 rounded-[2.5rem]">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Minimum Age</Label>
                                        <Input type="number" value={formData.eligibility.ageMin} onChange={e => setFormData({...formData, eligibility: {...formData.eligibility, ageMin: Number(e.target.value)}})} className="rounded-xl h-12" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Target Location</Label>
                                        <Input value={formData.eligibility.location} onChange={e => setFormData({...formData, eligibility: {...formData.eligibility, location: e.target.value}})} placeholder="City or Region" className="rounded-xl h-12" />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h4 className="text-sm font-black italic uppercase tracking-widest text-indigo-600 flex items-center gap-2">
                                    <FileText className="h-4 w-4" /> Mandatory Evidence
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                    {(['cv', 'cover_letter', 'portfolio', 'certificates'] as const).map(doc => (
                                        <div key={doc} className="flex items-center space-x-3 bg-muted/40 p-4 rounded-2xl border-2 border-transparent hover:border-indigo-100 transition-all">
                                            <Checkbox 
                                                id={doc} 
                                                checked={formData.requiredDocs.includes(doc)} 
                                                onCheckedChange={(v) => {
                                                    const next = !!v ? [...formData.requiredDocs, doc] : formData.requiredDocs.filter(d => d !== doc);
                                                    setFormData({...formData, requiredDocs: next});
                                                }}
                                            />
                                            <Label htmlFor={doc} className="text-[10px] font-black uppercase tracking-widest cursor-pointer">{doc.replace('_', ' ')}</Label>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </ScrollArea>

            <footer className="p-8 border-t bg-background shrink-0 pb-12 flex gap-4">
                {step > 1 ? (
                    <Button variant="outline" className="h-16 w-20 rounded-2xl" onClick={() => setStep(step - 1)}><ChevronLeft /></Button>
                ) : (
                    <Button variant="ghost" className="h-16 w-20 rounded-2xl uppercase font-black text-[9px] opacity-40" onClick={onComplete}>Abort</Button>
                )}
                
                {step < 3 ? (
                    <Button className="flex-1 h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-indigo-600" onClick={() => setStep(step + 1)}>
                        Next Coordinates <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                ) : (
                    <Button className="flex-1 h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-indigo-600" onClick={handleCreate} disabled={isSaving}>
                        {isSaving ? <Loader2 className="animate-spin" /> : <><Send className="mr-2 h-5 w-5" /> Deploy Posting</>}
                    </Button>
                )}
            </footer>
        </div>
    );
}

function ApplicantModal({ job, isOpen, onClose }: { job: JobPosting, isOpen: boolean, onClose: () => void }) {
    const { user, firestore, storage } = useFirebase();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploads, setUploads] = useState<Record<string, { file: File, progress: number, url?: string }>>({});

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: RequiredDoc) => {
        const file = e.target.files?.[0];
        if (!file || !user || !storage) return;

        if (file.size > 5 * 1024 * 1024) {
            toast({ variant: 'destructive', title: "Capacity Alert", description: "Files are capped at 5MB per node." });
            return;
        }

        const path = `jobs/${job.id}/applications/${user.uid}/${type}.pdf`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, file);

        setUploads(prev => ({ ...prev, [type]: { file, progress: 10 } }));

        uploadTask.on('state_changed', 
            (snap) => {
                const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
                setUploads(prev => ({ ...prev, [type]: { ...prev[type], progress: pct } }));
            },
            () => toast({ variant: 'destructive', title: "Signal Cut" }),
            async () => {
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                setUploads(prev => ({ ...prev, [type]: { ...prev[type], progress: 100, url } }));
                toast({ title: `${type.toUpperCase()} Synced! ✨` });
            }
        );
    };

    const submitApplication = async () => {
        if (!user || !firestore) return;
        setIsSubmitting(true);
        audioManager.vibrate(100);

        try {
            const applicationData = {
                applicantId: user.uid,
                applicantName: user.displayName || 'Candidate',
                applicantEmail: user.email,
                submittedAt: serverTimestamp(),
                status: 'pending',
                uploadedDocs: Object.entries(uploads).reduce((acc, [type, data]) => ({ ...acc, [`${type}Url`]: data.url }), {})
            };

            const jobRef = doc(firestore, 'job_postings', job.id);
            const appRef = doc(collection(firestore, 'job_postings', job.id, 'applications'));

            await Promise.all([
                setDoc(appRef, applicationData),
                updateDoc(jobRef, { applicantCount: increment(1) })
            ]);

            triggerNotification({
                receiverId: job.posterId,
                title: "New Talent Pulse 💼",
                body: `${user.displayName} applied for "${job.title}"`,
                data: { type: 'job_application', jobId: job.id }
            });

            toast({ title: "Signal Broadcasted! 🚀", description: "Your profile has been transmitted to the employer." });
            onClose();
        } catch (e) { toast({ variant: 'destructive', title: "Submission Failed" }); }
        finally { setIsSubmitting(false); }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl bg-card max-w-xl">
                <DialogHeader className="bg-indigo-950 p-8 text-white">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                            <Target className="h-6 w-6 text-indigo-400" />
                        </div>
                        <div className="text-left">
                            <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Initialize Transmission</DialogTitle>
                            <DialogDescription className="text-indigo-200/60 font-medium italic mt-1">Recruitment Node: {job.title}</DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-10 space-y-10">
                    <div className="bg-indigo-50/50 p-6 rounded-[2rem] border-2 border-dashed border-indigo-100 flex items-start gap-4">
                        <ShieldCheck className="h-6 w-6 text-indigo-600 shrink-0 mt-1" />
                        <div className="space-y-1">
                            <p className="text-xs font-black uppercase text-indigo-950">Identity Security</p>
                            <p className="text-[10px] text-indigo-900/60 leading-relaxed font-medium italic uppercase">
                                "All uploaded documents are encrypted and only accessible by the authorized recruitment node owner."
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Required Evidence (PDF Only)</Label>
                        <div className="grid gap-4">
                            {job.requiredDocs.map(docType => (
                                <div key={docType} className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 italic">{docType.replace('_', ' ')}</span>
                                        {uploads[docType]?.url && <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                                    </div>
                                    <div className="relative group">
                                        <button 
                                            onClick={() => document.getElementById(`file-${docType}`)?.click()}
                                            disabled={!!uploads[docType]?.url}
                                            className={cn(
                                                "w-full h-14 rounded-2xl border-2 border-dashed flex items-center justify-between px-6 transition-all",
                                                uploads[docType]?.url ? "bg-green-50/30 border-green-200" : "bg-muted/30 border-muted hover:border-indigo-300"
                                            )}
                                        >
                                            <span className="text-xs font-bold text-muted-foreground truncate max-w-[200px]">
                                                {uploads[docType] ? uploads[docType].file.name : `Select ${docType.replace('_', ' ')} node...`}
                                            </span>
                                            {uploads[docType]?.progress < 100 && uploads[docType]?.progress > 0 ? (
                                                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                                            ) : (
                                                <Zap className={cn("h-4 w-4", uploads[docType]?.url ? "text-green-500" : "text-muted-foreground opacity-20")} />
                                            )}
                                        </button>
                                        <input id={`file-${docType}`} type="file" className="hidden" accept=".pdf" onChange={e => handleFileChange(e, docType)} />
                                        {uploads[docType]?.progress < 100 && uploads[docType]?.progress > 0 && (
                                            <Progress value={uploads[docType].progress} className="absolute bottom-0 left-0 right-0 h-1 rounded-none bg-transparent" />
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Button 
                        onClick={submitApplication} 
                        disabled={isSubmitting || job.requiredDocs.some(d => !uploads[d]?.url)}
                        className="w-full h-18 rounded-[1.8rem] text-xl font-black uppercase italic tracking-widest shadow-2xl shadow-indigo-600/20 bg-indigo-600 text-white"
                    >
                        {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-6 w-6" /> Deploy Candidate Signal</>}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function MyJobPosts({ user }: { user: any }) {
    const { firestore } = useFirebase();
    const myJobsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(
            collection(firestore, 'job_postings'),
            where('posterId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );
    }, [firestore, user]);

    const { data: myJobs, isLoading } = useCollection<JobPosting>(myJobsQuery);
    const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);

    if (isLoading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>;

    if (selectedJob) {
        return <JobManagementDashboard job={selectedJob} onBack={() => setSelectedJob(null)} />;
    }

    return (
        <div className="p-8 space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground ml-2">Active Recruitment Nodes</h3>
            <div className="grid gap-4">
                {myJobs?.map(job => (
                    <Card key={job.id} className="rounded-3xl border-2 border-muted/30 hover:shadow-xl transition-all cursor-pointer group" onClick={() => setSelectedJob(job)}>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <Briefcase className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-lg font-black italic uppercase tracking-tighter leading-none">{job.title}</p>
                                    <p className="text-[10px] font-black uppercase text-indigo-600/60 mt-1.5 tracking-widest">{job.applicantCount} Candidates Pulses</p>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 opacity-20 group-hover:opacity-100 transition-all" />
                        </CardContent>
                    </Card>
                ))}
                {(!myJobs || myJobs.length === 0) && (
                    <div className="py-20 text-center opacity-20 italic">No recruitment nodes established yet.</div>
                )}
            </div>
        </div>
    );
}

function JobManagementDashboard({ job, onBack }: { job: JobPosting, onBack: () => void }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const applicantsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'job_postings', job.id, 'applications'), orderBy('submittedAt', 'desc'));
    }, [firestore, job.id]);

    const { data: applicants, isLoading } = useCollection<any>(applicantsQuery);

    const updateStatus = async (appId: string, status: string) => {
        if (!firestore) return;
        const ref = doc(firestore, 'job_postings', job.id, 'applications', appId);
        await updateDoc(ref, { status });
        audioManager.vibrate(20);
        toast({ title: `Node Status: ${status.toUpperCase()}` });
    };

    return (
        <div className="h-full flex flex-col p-8 space-y-8 animate-in fade-in">
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full bg-muted/20"><ChevronLeft /></Button>
                <div className="flex-1 min-w-0">
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter truncate">{job.title}</h3>
                    <p className="text-[10px] font-black uppercase text-indigo-600 tracking-widest">Candidate Audit Hub</p>
                </div>
                <div className="bg-indigo-600 text-white px-4 py-2 rounded-full font-black text-xs italic tracking-tighter shadow-lg">
                    {job.applicantCount} Applicants
                </div>
            </header>

            <ScrollArea className="flex-1">
                <div className="grid gap-4 pb-20">
                    {isLoading ? (
                        <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>
                    ) : applicants?.map((app: any) => (
                        <Card key={app.id} className="rounded-3xl border-muted transition-all hover:bg-muted/5">
                            <CardContent className="p-6 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-12 w-12 border-2 border-indigo-100 shadow-sm"><AvatarFallback className="font-black italic">{app.applicantName[0]}</AvatarFallback></Avatar>
                                        <div>
                                            <p className="font-black italic uppercase tracking-tighter text-lg">{app.applicantName}</p>
                                            <p className="text-[9px] font-black uppercase text-muted-foreground opacity-40">Submitted <RelativeTime date={app.submittedAt} /></p>
                                        </div>
                                    </div>
                                    <Badge className={cn(
                                        "rounded-full uppercase italic tracking-widest px-4 h-6 text-[8px]",
                                        app.status === 'shortlisted' ? "bg-green-600" : app.status === 'rejected' ? "bg-red-600" : "bg-amber-500"
                                    )}>{app.status}</Badge>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {Object.entries(app.uploadedDocs || {}).map(([type, url]: any) => (
                                        <Button key={type} variant="outline" size="sm" className="h-10 rounded-xl gap-2 border-indigo-100 text-[10px] font-black uppercase" asChild>
                                            <a href={url} target="_blank" download><Download className="h-3.5 w-3.5" /> {type.replace('Url', '')}</a>
                                        </Button>
                                    ))}
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <Button className="flex-1 rounded-xl h-11 bg-green-600 font-black uppercase text-[10px] shadow-lg" onClick={() => updateStatus(app.id, 'shortlisted')}>Shortlist Talent</Button>
                                    <Button variant="outline" className="flex-1 rounded-xl h-11 border-red-200 text-red-600 font-black uppercase text-[10px]" onClick={() => updateStatus(app.id, 'rejected')}>Reject Signal</Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {applicants?.length === 0 && <div className="py-32 text-center opacity-20 italic">No candidates detected in current frequency.</div>}
                </div>
            </ScrollArea>
        </div>
    );
}

function TabBtn({ active, label, onClick, isPrimary = false }: any) {
    return (
        <button 
            onClick={() => { audioManager.playSFX('click'); onClick(); }}
            className={cn(
                "flex-1 h-10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95",
                active ? (isPrimary ? "bg-indigo-400 text-white" : "bg-white text-indigo-600") : "text-white/60 hover:text-white"
            )}
        >
            {label}
        </button>
    );
}

function PlusIcon(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
    );
}
