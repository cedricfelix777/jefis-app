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
  Info
} from 'lucide-react';
import { Link } from '@/navigation';
import { cn } from '@/lib/utils';
import { useInteractionStore } from '@/lib/store';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

/**
 * @fileOverview Refined Lifestyle Suite Hub.
 * Optimized with dedicated sections for Gaming and Operations.
 * Includes Protocol Guides (Instructions) for all 8 core tools.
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
      <PopoverContent className="w-[340px] p-0 border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-card z-[300]" align="end" sideOffset={12}>
        <div className="bg-primary p-6 text-white text-center space-y-1">
          <div className="flex justify-between items-center mb-2">
            <Zap className="h-4 w-4 opacity-50" />
            <div className="flex items-center gap-1.5 bg-white/20 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest">
              <Cloud className="h-2 w-2" /> Sync Active
            </div>
          </div>
          <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Lifestyle Suite</h4>
          <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Ecosystem Strategic Center</p>
        </div>

        <ScrollArea className="h-[70vh]">
            <div className="p-4 space-y-6">
                {/* SECTION: TACTICAL GAMING */}
                <div className="space-y-3">
                    <div className="px-3 flex items-center justify-between">
                        <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-50">Tactical Arena</h5>
                        <span className="bg-orange-100 text-orange-600 text-[7px] font-black uppercase px-2 py-0.5 rounded-full">RTDB Pulse</span>
                    </div>
                    <ToolLink 
                        href="/gaming" 
                        icon={<Gamepad2 className="h-5 w-5 text-orange-600" />} 
                        label="Gaming Zone" 
                        desc="Play Tactical Games & Win Matches"
                        guide="Protocol: Select Checkers, Last Card, or Puzzles. Earn XP by completing matches. Multiplayer matches use real-time RTDB sync."
                        color="bg-orange-50"
                        badge="HOT"
                    />
                </div>

                <Separator className="bg-muted/50" />

                {/* SECTION: LIFESTYLE & OPERATIONS */}
                <div className="space-y-3 pb-8">
                    <div className="px-3">
                        <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-50">Lifestyle & Operations</h5>
                    </div>
                    
                    <div className="grid gap-2">
                        <ToolLink 
                            href="/lifestyle/business-progress" 
                            icon={<Briefcase className="h-5 w-5 text-indigo-600" />} 
                            label="Operations Node" 
                            desc="Business Progress & Team Sync"
                            guide="Protocol: Log commercial income/outflow and track inventory. Generate professional statements for your business node."
                            color="bg-indigo-50"
                        />

                        <ToolLink 
                            href="/lifestyle/scheduler" 
                            icon={<CalendarCheck2 className="h-5 w-5 text-blue-600" />} 
                            label="Scheduler" 
                            desc="Timeline & Reminders"
                            guide="Protocol: Schedule tasks with alarms. Keywords trigger automated notes drafting in your Smart Archive."
                            color="bg-blue-50"
                        />

                        <ToolLink 
                            href="/lifestyle/shopping-list" 
                            icon={<ShoppingBag className="h-5 w-5 text-pink-600" />} 
                            label="Shopping List" 
                            desc="Strategic Procurement"
                            guide="Protocol: Create shopping baskets. Bridge items to your scheduler for timed procurement alerts and notifications."
                            color="bg-pink-50"
                        />

                        <ToolLink 
                            href="/lifestyle/budgeting" 
                            icon={<Wallet className="h-5 w-5 text-emerald-600" />} 
                            label="Budgeting Tool" 
                            desc="High-Precision Cash Ledger"
                            guide="Protocol: Track multi-currency inflows. Visualize trends using the analytical engine for strategic financial planning."
                            color="bg-emerald-50"
                        />

                        <ToolLink 
                            href="/lifestyle/investment-appraisal" 
                            icon={<TrendingUp className="h-5 w-5 text-amber-600" />} 
                            label="Appraisal Tool" 
                            desc="NPV, IRR & Analytics"
                            guide="Protocol: Input capital and yearly profit flows. Deterministic logic provides an instant Accept/Reject signal."
                            color="bg-amber-50"
                        />

                        <ToolLink 
                            href="/lifestyle/notes" 
                            icon={<FileText className="h-5 w-5 text-purple-600" />} 
                            label="Smart Notes" 
                            desc="Knowledge Archive & Drafting"
                            guide="Protocol: Organize ideas into folder nodes. Capture vision snippets bridged from your scheduler or marketplace."
                            color="bg-purple-50"
                        />
                        
                        <ToolLink 
                            href="/lifestyle/plans" 
                            icon={<LayoutList className="h-5 w-5 text-primary" />} 
                            label="Strategic Plans" 
                            desc="Vision Execution Hub"
                            guide="Protocol: Define high-level goals and subdivisions. Mark stages as complete and perform the audit once fulfilled."
                            color="bg-primary/5"
                        />
                    </div>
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

interface ToolLinkProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    desc: string;
    guide: string;
    color: string;
    badge?: string;
}

function ToolLink({ href, icon, label, desc, guide, color, badge }: ToolLinkProps) {
  return (
    <Link href={href} className="block group">
      <div className={cn(
        "flex flex-col gap-3 p-4 rounded-[2rem] transition-all hover:bg-muted cursor-pointer active:scale-95 border-2 border-transparent hover:border-primary/10",
      )}>
        <div className="flex items-center gap-4">
            <div className={cn("h-11 w-11 rounded-[1.2rem] flex items-center justify-center shrink-0 shadow-inner", color)}>
            {icon}
            </div>
            <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-0.5">
                <p className="text-sm font-black italic uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">{label}</p>
                {badge && <span className="bg-primary text-white text-[7px] font-black uppercase px-1.5 py-0.5 rounded-full shadow-lg">{badge}</span>}
            </div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase truncate opacity-60 tracking-wider">{desc}</p>
            </div>
        </div>
        <div className="bg-background/50 rounded-2xl p-3 border border-dashed group-hover:border-primary/20 transition-colors">
            <div className="flex items-start gap-2">
                <Info className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                <p className="text-[9px] font-medium leading-relaxed italic text-muted-foreground/80">{guide}</p>
            </div>
        </div>
      </div>
    </Link>
  );
}