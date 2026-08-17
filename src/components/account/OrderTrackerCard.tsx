'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Package, Clock, Truck, CheckCircle2, Box, ArrowRight, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const STATUS_STEPS = [
    { key: 'placed', label: 'Order Placed', icon: Box },
    { key: 'dispatched', label: 'Dispatched', icon: Package },
    { key: 'transit', label: 'Out for Delivery', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2 }
];

/**
 * @fileOverview Logistics & Order Tracker Node.
 * Monitors active B2B and Marketplace orders with a visual progress stepper.
 */
export function OrderTrackerCard() {
    const { user, firestore } = useFirebase() || {};

    const ordersQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'orders'),
            where('buyerId', '==', user.uid),
            where('status', '!=', 'delivered'),
            orderBy('createdAt', 'desc'),
            limit(5)
        );
    }, [user, firestore]);

    const { data: orders, isLoading } = useCollection<any>(ordersQuery);

    if (isLoading) return (
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card p-10 flex flex-col items-center justify-center gap-4 opacity-40">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest">Syncing Logistics Pulse</p>
        </Card>
    );

    return (
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
            <CardHeader className="p-10 border-b flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        <Truck className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Active Logistics</CardTitle>
                </div>
                <Badge variant="outline" className="rounded-full text-[9px] font-black uppercase px-4">{orders?.length || 0} In-Transit</Badge>
            </CardHeader>
            <CardContent className="p-0">
                {orders && orders.length > 0 ? (
                    <div className="divide-y divide-muted/50">
                        {orders.map(order => (
                            <OrderNode key={order.id} order={order} />
                        ))}
                    </div>
                ) : (
                    <div className="p-20 text-center space-y-4">
                        <Box className="h-16 w-16 mx-auto opacity-10" />
                        <div className="space-y-1">
                            <h4 className="text-xl font-black italic uppercase tracking-tighter opacity-30">Logistics Silent</h4>
                            <p className="text-xs text-muted-foreground font-medium italic">"No active delivery nodes detected in your archive."</p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function OrderNode({ order }: { order: any }) {
    const currentStatusIdx = STATUS_STEPS.findIndex(s => s.key === order.status);
    
    return (
        <div className="p-10 space-y-10 group hover:bg-muted/5 transition-colors">
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <h5 className="font-black italic uppercase tracking-tighter text-xl">{order.productName || 'Equipment Node'}</h5>
                    <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest">ID: {order.id.substring(0, 12)}</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase opacity-40">Est. Arrival</p>
                    <p className="text-lg font-black italic tracking-tighter text-primary">{order.estimatedArrival || 'TBD'}</p>
                </div>
            </div>

            {/* Visual Stepper Node */}
            <div className="relative pt-2">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-muted rounded-full -translate-y-1/2" />
                <div 
                    className="absolute top-1/2 left-0 h-1 bg-primary rounded-full -translate-y-1/2 transition-all duration-1000" 
                    style={{ width: `${(currentStatusIdx / (STATUS_STEPS.length - 1)) * 100}%` }}
                />
                
                <div className="relative flex justify-between">
                    {STATUS_STEPS.map((step, idx) => {
                        const isCompleted = idx <= currentStatusIdx;
                        const StepIcon = step.icon;
                        return (
                            <div key={step.key} className="flex flex-col items-center gap-3">
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-500 z-10 border-4 border-background",
                                    isCompleted ? "bg-primary text-white shadow-lg" : "bg-muted text-muted-foreground"
                                )}>
                                    <StepIcon className="h-4 w-4" />
                                </div>
                                <span className={cn(
                                    "text-[8px] font-black uppercase tracking-widest absolute -bottom-6 whitespace-nowrap",
                                    isCompleted ? "text-primary" : "text-muted-foreground opacity-40"
                                )}>
                                    {step.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
            
            <div className="pt-6 flex justify-end">
                <Button variant="ghost" size="sm" className="rounded-full text-[9px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 gap-2">
                    Visual Tracking <ChevronRight className="h-3 w-3" />
                </Button>
            </div>
        </div>
    );
}

function Badge({ className, variant, children }: any) {
    return <span className={cn("px-2 py-0.5 rounded-full border text-[10px]", className)}>{children}</span>;
}
