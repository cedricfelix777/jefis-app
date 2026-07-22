'use client';

import { useState, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from './ui/button';
import { 
  CalendarCheck2, 
  Wallet, 
  FileText, 
  LayoutList, 
  Zap, 
  LayoutGrid,
  Gamepad2,
  Briefcase,
  TrendingUp,
  Cloud,
  ShoppingBag,
  BookOpen,
  ChevronRight,
  Info,
  ShieldCheck
} from 'lucide-react';
import { Link } from '@/navigation';
import { cn } from '@/lib/utils';
import { useInteractionStore } from '@/lib/store';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";

/**
 * @fileOverview High-Fidelity Lifestyle Suite Hub.
 * Optimized with Instruction Centralization Protocol.
 * NOTES: Descriptions removed from main grid; centralized in System Manual tool.
 */
export function LifestyleWidget() {
  const [isMounted, setIsMounted] = useState(false);
  const setIsLifestyleOpen = useInteractionStore(state => state.setIsLifestyleOpen);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <Popover onOpenChange={setIsLifestyleOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-full transition-all hover:bg-primary/5 text-primary active:scale-90"
        >
          <LayoutGrid className="h-5 w-5" />
          <span className="sr-only">Open Lifestyle Suite</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0 border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-card z-[300]" align="end" sideOffset={12}>
        <div className="bg-primary p-6 text-white text-center space-y-1">
          <div className="flex justify-between items-center mb-2">
            <Zap className="h-4 w-4 opacity-50" />
            <div className="flex items-center gap-1.5 bg-white/20 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest">
              <Cloud className="h-2 w-2" /> Sync Active
            </div>
          </div>
          <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Lifestyle Suite</h4>
          <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Strategic Center</p>
        </div>

        <ScrollArea className="h-[65vh]">
            <div className="p-4 space-y-6">
                {/* SECTION: TACTICAL GAMING */}
                <div className="space-y-2">
                    <div className="px-3">
                        <h5 className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-50">Tactical Arena</h5>
                    </div>
                    <ToolLink 
                        href="/gaming" 
                        icon={<Gamepad2 className="h-5 w-5 text-orange-600" />} 
                        label="Gaming Zone" 
                        color="bg-orange-50"
                        badge="LIVE"
                    />
                </div>

                <Separator className="bg-muted/50" />

                {/* SECTION: LIFESTYLE & OPERATIONS */}
                <div className="space-y-2">
                    <div className="px-3">
                        <h5 className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-50">Operations</h5>
                    </div>
                    
                    <div className="grid gap-1">
                        <ToolLink 
                            href="/lifestyle/business-progress" 
                            icon={<Briefcase className="h-5 w-5 text-indigo-600" />} 
                            label="Operations Node" 
                            color="bg-indigo-50"
                        />

                        <ToolLink 
                            href="/lifestyle/scheduler" 
                            icon={<CalendarCheck2 className="h-5 w-5 text-blue-600" />} 
                            label="Scheduler" 
                            color="bg-blue-50"
                        />

                        <ToolLink 
                            href="/lifestyle/shopping-list" 
                            icon={<ShoppingBag className="h-5 w-5 text-pink-600" />} 
                            label="Shopping List" 
                            color="bg-pink-50"
                        />

                        <ToolLink 
                            href="/lifestyle/budgeting" 
                            icon={<Wallet className="h-5 w-5 text-emerald-600" />} 
                            label="Budgeting Tool" 
                            color="bg-emerald-50"
                        />

                        <ToolLink 
                            href="/lifestyle/investment-appraisal" 
                            icon={<TrendingUp className="h-5 w-5 text-amber-600" />} 
                            label="Appraisal Tool" 
                            color="bg-amber-50"
                        />

                        <ToolLink 
                            href="/lifestyle/notes" 
                            icon={<FileText className="h-5 w-5 text-purple-600" />} 
                            label="Smart Notes" 
                            color="bg-purple-50"
                        />
                        
                        <ToolLink 
                            href="/lifestyle/plans" 
                            icon={<LayoutList className="h-5 w-5 text-primary" />} 
                            label="Strategic Plans" 
                            color="bg-primary/5"
                        />
                    </div>
                </div>

                <Separator className="bg-muted/50" />

                {/* SECTION: SYSTEM MANUAL TOOL */}
                <div className="pb-8">
                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="w-full flex items-center gap-4 p-4 rounded-[2rem] transition-all hover:bg-muted cursor-pointer active:scale-95 group">
                                <div className="h-11 w-11 rounded-[1.2rem] bg-slate-900 flex items-center justify-center shrink-0 shadow-inner">
                                    <BookOpen className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="text-sm font-black italic uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">System Manual</p>
                                    <p className="text-[8px] font-bold text-muted-foreground uppercase mt-1">Ecosystem Protocol Guide</p>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground opacity-20" />
                            </button>
                        </DialogTrigger>
                        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-background max-h-[80vh] flex flex-col">
                            <DialogHeader className="bg-slate-900 p-8 text-white shrink-0">
                                <div className="flex items-center gap-4">
                                    <BookOpen className="h-8 w-8 text-primary" />
                                    <div className="text-left">
                                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">System Manual</DialogTitle>
                                        <DialogDescription className="text-white/60 font-medium italic">Ecosystem Protocol Guide V1.0</DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>
                            <ScrollArea className="flex-1 p-8">
                                <div className="space-y-6">
                                    <ManualEntry title="Tactical Gaming" text="Access the Arena to play Checkers, Last Card, or Puzzles. Win matches to earn XP nodes." />
                                    <ManualEntry title="Operations Node" text="High-precision business management. Track inventory, team progress, and commercial history." />
                                    <ManualEntry title="Scheduler" text="Log timeline tasks with custom alarms. Keywords trigger automated Smart Note drafts." />
                                    <ManualEntry title="Shopping List" text="Create procurement baskets and bridge items directly to your scheduler for timed alerts." />
                                    <ManualEntry title="Budgeting Tool" text="Multi-currency cash ledger. Synchronize income and outflows with real-time visualization." />
                                    <ManualEntry title="Appraisal Tool" text="Strategic financial engine. Input capital and cashflows for deterministic Accept/Reject signals." />
                                    <ManualEntry title="Smart Notes" text="Capture knowledge in cloud-synced folders. Uses AI-assisted drafting for speed." />
                                    <ManualEntry title="Strategic Plans" text="Execute long-term visions by breaking them into manageable tactical subdivisions." />
                                    
                                    <div className="pt-6 flex flex-col items-center gap-3 opacity-20 border-t border-dashed">
                                        <ShieldCheck className="h-8 w-8" />
                                        <p className="text-[9px] font-black uppercase tracking-[0.4em]">Jefis Standard Operating Protocol</p>
                                    </div>
                                </div>
                            </ScrollArea>
                            <DialogFooter className="p-4 border-t bg-muted/20">
                                <DialogClose asChild><Button className="w-full rounded-xl font-black uppercase italic tracking-widest">Close Manual</Button></DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </ScrollArea>
        
        <div className="p-4 border-t bg-muted/20 text-center pb-6">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-40 italic">Secure Ecosystem Hub Node</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ManualEntry({ title, text }: { title: string, text: string }) {
    return (
        <div className="space-y-1.5 p-4 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/20 transition-all">
            <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                <p className="text-[11px] font-black uppercase text-primary tracking-tight">{title}</p>
            </div>
            <p className="text-xs font-medium leading-relaxed italic text-muted-foreground pl-3.5">"{text}"</p>
        </div>
    );
}

interface ToolLinkProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    color: string;
    badge?: string;
}

function ToolLink({ href, icon, label, color, badge }: ToolLinkProps) {
  return (
    <Link href={href} className="block group">
      <div className={cn(
        "flex items-center gap-4 p-4 rounded-[2rem] transition-all hover:bg-muted cursor-pointer active:scale-95 border-2 border-transparent hover:border-primary/10",
      )}>
        <div className={cn("h-11 w-11 rounded-[1.2rem] flex items-center justify-center shrink-0 shadow-inner", color)}>
        {icon}
        </div>
        <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
                <p className="text-sm font-black italic uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">{label}</p>
                {badge && <span className="bg-primary text-white text-[7px] font-black uppercase px-1.5 py-0.5 rounded-full shadow-lg">{badge}</span>}
            </div>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}
