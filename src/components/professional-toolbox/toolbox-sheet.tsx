"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle,
    SheetDescription
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Calendar, 
    Target, 
    FileEdit, 
    Users, 
    Bell, 
    Wallet,
    Zap,
    Loader2,
    HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { driver } from 'driver.js';
import "driver.js/dist/driver.css";

const AgendaSection = dynamic(() => import('./agenda-section').then(mod => mod.AgendaSection), { 
    loading: () => <SectionLoader label="Meeting Protocol" /> 
});
const StrategySection = dynamic(() => import('./strategy-section').then(mod => mod.StrategySection), { 
    loading: () => <SectionLoader label="Strategic Goals" /> 
});
const BudgetSection = dynamic(() => import('./budget-section').then(mod => mod.BudgetSection), { 
    loading: () => <SectionLoader label="Financial Ledger" /> 
});
const AttendanceSection = dynamic(() => import('./attendance-section').then(mod => mod.AttendanceSection), { 
    loading: () => <SectionLoader label="Roll Call" /> 
});
const ReminderSection = dynamic(() => import('./reminder-section').then(mod => mod.ReminderSection), { 
    loading: () => <SectionLoader label="Team Alerts" /> 
});

interface ProfessionalToolboxProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    convoId: string;
}

export function ProfessionalToolbox({ isOpen, onOpenChange, convoId }: ProfessionalToolboxProps) {
    const [activeTab, setActiveTab] = useState('strategy');

    const handleTour = () => {
        const d = driver({
            showProgress: true,
            steps: [
                { element: '#toolbox-tabs', popover: { title: 'Tactical Suite', description: 'Switch between Goals, Schedule, Meetings, and Budgets.' } },
                { element: '#toolbox-content', popover: { title: 'Collaborative Data', description: 'Shared inputs are synced across all professional node members.' } }
            ]
        });
        d.drive();
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-xl p-0 flex flex-col bg-background border-l shadow-2xl z-[5000]">
                <SheetHeader className="p-6 border-b bg-primary text-white space-y-1">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                <Zap className="h-6 w-6" />
                            </div>
                            <div>
                                <SheetTitle className="text-2xl font-black italic uppercase tracking-tighter text-white leading-none">Professional Toolbox</SheetTitle>
                                <SheetDescription className="text-white/60 font-medium italic mt-1">Ecosystem Commercial Node</SheetDescription>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={handleTour} className="text-white hover:bg-white/10 rounded-full">
                            <HelpCircle className="h-5 w-5" />
                        </Button>
                    </div>
                </SheetHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                    <TabsList id="toolbox-tabs" className="grid grid-cols-5 h-14 bg-muted/50 rounded-none border-b p-1">
                        <ToolTab value="strategy" icon={<Target className="h-4 w-4" />} label="Goals" />
                        <ToolTab value="calendar" icon={<Calendar className="h-4 w-4" />} label="Schedule" />
                        <ToolTab value="meeting" icon={<FileEdit className="h-4 w-4" />} label="Meet" />
                        <ToolTab value="finance" icon={<Wallet className="h-4 w-4" />} label="Budget" />
                        <ToolTab value="reminders" icon={<Bell className="h-4 w-4" />} label="Alerts" />
                    </TabsList>

                    <div id="toolbox-content" className="flex-1 overflow-y-auto">
                        <TabsContent value="strategy" className="m-0 h-full"><StrategySection convoId={convoId} /></TabsContent>
                        <TabsContent value="calendar" className="m-0 h-full p-6 text-center py-32 space-y-4">
                            <Calendar className="h-12 w-12 mx-auto opacity-10" /><p className="font-black uppercase text-xs opacity-40">Timeline Sync Pending</p>
                        </TabsContent>
                        <TabsContent value="meeting" className="m-0 h-full"><AgendaSection convoId={convoId} /></TabsContent>
                        <TabsContent value="finance" className="m-0 h-full"><BudgetSection convoId={convoId} /></TabsContent>
                        <TabsContent value="reminders" className="m-0 h-full"><ReminderSection convoId={convoId} /></TabsContent>
                    </div>
                </Tabs>
            </SheetContent>
        </Sheet>
    );
}

function ToolTab({ value, icon, label }: { value: string, icon: React.ReactNode, label: string }) {
    return (
        <TabsTrigger value={value} className="rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary flex flex-col items-center justify-center gap-1 h-full py-1">
            {icon}<span className="text-[8px] font-black uppercase tracking-tighter">{label}</span>
        </TabsTrigger>
    );
}

function SectionLoader({ label }: { label: string }) {
    return (
        <div className="h-full w-full flex flex-col items-center justify-center p-12 text-center gap-4 opacity-40">
            <Loader2 className="h-8 w-8 animate-spin" /><p className="text-[10px] font-black uppercase tracking-widest">Opening {label} Node</p>
        </div>
    );
}