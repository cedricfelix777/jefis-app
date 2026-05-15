
'use client';

import React, { useMemo, useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Clock, CheckCircle2, XCircle, ArrowRight, Loader2, User, Phone, Zap, PieChart, TrendingUp, Inbox } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { RelativeTime } from '@/components/relative-time';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function QuotationsDashboard() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('received');

    // Received Requests (Seller's perspective)
    const receivedQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'quotationRequests'),
            where('posterId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    // Sent Quotes (Sellers perspective - quotes they sent out)
    const sentQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'quotationReplies'),
            where('quotedBy.userId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: requests, isLoading: requestsLoading } = useCollection<any>(receivedQuery);
    const { data: quotes, isLoading: sentLoading } = useCollection<any>(sentQuery);

    const stats = useMemo(() => {
        if (!requests) return { total: 0, pending: 0, quoted: 0, acceptanceRate: 0 };
        const total = requests.length;
        const pending = requests.filter(r => r.status === 'pending').length;
        const quoted = requests.filter(r => r.status === 'quoted').length;
        return { total, pending, quoted, acceptanceRate: 85 }; // Mock rate
    }, [requests]);

    if (requestsLoading || sentLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        <Inbox className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Quotation Hub</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium">B2B Trade & Professional Deals Management.</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard label="Total Requests" value={stats.total} icon={<FileText />} color="text-blue-600" />
                <StatCard label="Pending Action" value={stats.pending} icon={<Clock />} color="text-amber-600" />
                <StatCard label="Response Rate" value={`${stats.acceptanceRate}%`} icon={<TrendingUp />} color="text-green-600" />
                <StatCard label="Revenue Target" value="TZS 2.4M" icon={<Zap />} color="text-primary" />
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="flex h-14 bg-muted/50 p-1 rounded-2xl border-none shadow-inner mb-8 max-w-md">
                    <TabsTrigger value="received" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        Requests Received ({stats.pending})
                    </TabsTrigger>
                    <TabsTrigger value="sent" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        Quotes Sent ({quotes?.length || 0})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="received" className="space-y-6">
                    {requests && requests.length > 0 ? (
                        <div className="grid gap-4">
                            {requests.map(req => (
                                <RFQRequestCard key={req.id} request={req} />
                            ))}
                        </div>
                    ) : (
                        <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                            <Inbox className="h-16 w-16 mx-auto opacity-10 mb-4" />
                            <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Inbox Empty</h3>
                            <p className="text-sm text-muted-foreground font-medium">New requests will appear here as they arrive.</p>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="sent" className="space-y-6">
                    {quotes && quotes.length > 0 ? (
                        <div className="grid gap-4">
                            {quotes.map(quote => (
                                <RFQSentCard key={quote.id} quote={quote} />
                            ))}
                        </div>
                    ) : (
                        <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                            <Send className="h-16 w-16 mx-auto opacity-10 mb-4" />
                            <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">No Quotes Sent</h3>
                            <p className="text-sm text-muted-foreground font-medium">Start replying to requests to populate your history.</p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}

function RFQRequestCard({ request }: { request: any }) {
    const isUrgent = request.priority === 'urgent';
    const hasDeadline = !!request.deadline;

    return (
        <Card className={cn(
            "rounded-3xl border-2 transition-all hover:shadow-xl group overflow-hidden",
            isUrgent ? "border-red-500/20 bg-red-50/5" : "border-muted/30"
        )}>
            <div className={cn("h-1.5 w-full", isUrgent ? "bg-red-500" : "bg-primary")} />
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="flex-1 space-y-4 min-w-0">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                            <User className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-xl font-black italic uppercase tracking-tighter truncate">{request.requesterName}</h3>
                            <p className="text-[10px] uppercase font-black opacity-30 tracking-widest flex items-center gap-2">
                                Requested <RelativeTime date={request.createdAt} />
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full">
                            <FileText className="h-3 w-3 text-primary" /> {request.itemsRequested?.length} Items
                        </div>
                        {hasDeadline && (
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full">
                                <Clock className="h-3 w-3 text-primary" /> Due: {format(request.deadline.toDate(), 'MMM dd')}
                            </div>
                        )}
                        <div className={cn(
                            "px-3 py-1 rounded-full",
                            isUrgent ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
                        )}>
                            {request.priority} Priority
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 shrink-0 w-full md:w-auto">
                    <Button variant="outline" className="flex-1 md:flex-none rounded-xl h-12 font-bold px-6">View Details</Button>
                    <Button className="flex-1 md:flex-none rounded-xl h-12 bg-primary font-black uppercase italic tracking-tighter px-8 shadow-lg shadow-primary/20">
                        Send Quote
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function RFQSentCard({ quote }: { quote: any }) {
    return (
        <Card className="rounded-3xl border-2 border-muted/30 transition-all hover:shadow-xl overflow-hidden">
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                         <div className="h-10 w-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-600">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                             <h3 className="text-xl font-black italic uppercase tracking-tighter">Quote to {quote.quotedBy?.name}</h3>
                             <p className="text-[10px] font-black uppercase opacity-30 tracking-widest">Sent on {format(quote.createdAt?.toDate() || new Date(), 'PPP')}</p>
                        </div>
                    </div>
                    <div className="text-3xl font-black italic tracking-tighter text-primary">
                        {quote.currency} {quote.totalQuote?.toLocaleString()}
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="ghost" className="rounded-xl font-black uppercase italic text-[10px] tracking-widest opacity-40">View Quote</Button>
                    <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 rounded-full h-8 px-4 font-black uppercase tracking-widest">Awaiting Response</Badge>
                </div>
            </CardContent>
        </Card>
    )
}

function StatCard({ label, value, icon, color }: any) {
    return (
        <Card className="rounded-[2rem] border-none shadow-lg overflow-hidden group">
            <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center bg-muted transition-transform group-hover:scale-110", color)}>
                        {React.cloneElement(icon, { className: "h-6 w-6" })}
                    </div>
                    <TrendingUp className="h-4 w-4 opacity-10" />
                </div>
                <p className="text-3xl font-black italic tracking-tighter leading-none mb-1">{value}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{label}</p>
            </CardContent>
        </Card>
    );
}
