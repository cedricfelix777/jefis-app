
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
  Radio,
  Languages,
  Cloud,
  ShoppingBag
} from 'lucide-react';
import { Link } from '@/navigation';
import { cn } from '@/lib/utils';
import { useInteractionStore } from '@/lib/store';
import { ScrollArea } from './ui/scroll-area';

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
      <PopoverContent className="w-80 p-0 border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-card z-[300]" align="end" sideOffset={12}>
        <div className="bg-primary p-6 text-white text-center space-y-1">
          <div className="flex justify-between items-center mb-2">
            <Zap className="h-4 w-4 opacity-50" />
            <div className="flex items-center gap-1.5 bg-white/20 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest">
              <Cloud className="h-2 w-2" /> Sync Active
            </div>
          </div>
          <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Lifestyle Suite</h4>
          <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Strategic Tactical Arena</p>
        </div>

        <ScrollArea className="max-h-[65vh]">
            <div className="p-4 space-y-2">
                <div className="grid gap-2">
                    <ToolLink 
                        href="/gaming" 
                        icon={<Gamepad2 className="h-5 w-5 text-orange-600" />} 
                        label="Gaming Zone" 
                        desc="Tactical Arena & Duels"
                        color="bg-orange-50"
                        badge="HOT"
                    />

                    <ToolLink 
                        href="/talkrooms" 
                        icon={<Radio className="h-5 w-5 text-red-600" />} 
                        label="Live Talk" 
                        desc="Audio Stages & Broadcast"
                        color="bg-red-50"
                    />

                    <ToolLink 
                        href="/translate" 
                        icon={<Languages className="h-5 w-5 text-green-600" />} 
                        label="Translator" 
                        desc="Mirror Pulse AI"
                        color="bg-green-50"
                    />

                    <ToolLink 
                        href="/lifestyle/business-progress" 
                        icon={<Briefcase className="h-5 w-5 text-indigo-600" />} 
                        label="Operations Node" 
                        desc="Commercial Ledger"
                        color="bg-indigo-50"
                    />

                    <ToolLink 
                        href="/lifestyle/scheduler" 
                        icon={<CalendarCheck2 className="h-5 w-5 text-blue-600" />} 
                        label="Scheduler" 
                        desc="Timeline & Reminders"
                        color="bg-blue-50"
                    />

                    <ToolLink 
                        href="/lifestyle/shopping-list" 
                        icon={<ShoppingBag className="h-5 w-5 text-pink-600" />} 
                        label="Shopping List" 
                        desc="Strategic Procurement"
                        color="bg-pink-50"
                    />

                    <ToolLink 
                        href="/lifestyle/budgeting" 
                        icon={<Wallet className="h-5 w-5 text-emerald-600" />} 
                        label="Budgeting" 
                        desc="Personal Cash Tracker"
                        color="bg-emerald-50"
                    />

                    <ToolLink 
                        href="/lifestyle/investment-appraisal" 
                        icon={<TrendingUp className="h-5 w-5 text-amber-600" />} 
                        label="Appraisal Tool" 
                        desc="NPV, IRR & Analytics"
                        color="bg-amber-50"
                    />

                    <ToolLink 
                        href="/lifestyle/notes" 
                        icon={<FileText className="h-5 w-5 text-purple-600" />} 
                        label="Smart Notes" 
                        desc="Ideas & Folders"
                        color="bg-purple-50"
                    />
                    
                    <ToolLink 
                        href="/lifestyle/plans" 
                        icon={<LayoutList className="h-5 w-5 text-primary" />} 
                        label="Strategic Plans" 
                        desc="Vision Execution"
                        color="bg-primary/5"
                    />
                </div>
            </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function ToolLink({ href, icon, label, desc, color, badge }: { href: string, icon: React.ReactNode, label: string, desc: string, color: string, badge?: string }) {
  return (
    <Link href={href} className="block group">
      <div className={cn(
        "flex items-center gap-3 p-3 rounded-2xl transition-all hover:translate-x-1",
        "hover:bg-muted cursor-pointer active:scale-95"
      )}>
        <div className={cn("h-10 w-10 rounded-2xl flex items-center justify-center shadow-inner", color)}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
             <p className="text-sm font-black italic uppercase tracking-tighter leading-none">{label}</p>
             {badge && <span className="bg-primary/10 text-primary text-[7px] font-black uppercase px-1.5 py-0.5 rounded-full">{badge}</span>}
          </div>
          <p className="text-[9px] font-bold text-muted-foreground uppercase truncate opacity-60 tracking-wider">{desc}</p>
        </div>
      </div>
    </Link>
  );
}
