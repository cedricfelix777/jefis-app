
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
  Sparkles, 
  Wallet, 
  FileText, 
  LayoutList, 
  BookOpen, 
  Cloud,
  Zap,
  ChevronRight,
  Info,
  Briefcase,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export function LifestyleWidget() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="default"
          className={cn(
            "h-14 w-14 rounded-full shadow-2xl bg-primary text-primary-foreground border-4 border-background animate-in zoom-in"
          )}
        >
          <Sparkles className="h-7 w-7" />
          <span className="sr-only">Open Lifestyle Tools</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-card" align="end" sideOffset={12}>
        <div className="bg-primary p-6 text-white text-center space-y-1">
          <div className="flex justify-between items-center mb-2">
            <Zap className="h-4 w-4 opacity-50" />
            <div className="flex items-center gap-1.5 bg-white/20 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest">
              <Cloud className="h-2 w-2" /> Sync Active
            </div>
          </div>
          <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Lifestyle Tools</h4>
          <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Your Private Productivity Hub</p>
        </div>

        <div className="p-4 space-y-2">
          <div className="grid gap-2">
            <ToolLink 
              href="/lifestyle/business-progress" 
              icon={<Briefcase className="h-5 w-5 text-indigo-600" />} 
              label="Business" 
              desc="Collaboration & Progress"
              color="bg-indigo-50"
            />
            <ToolLink 
              href="/lifestyle/investment-appraisal" 
              icon={<TrendingUp className="h-5 w-5 text-emerald-600" />} 
              label="Appraisal" 
              desc="NPV & IRR Analysis"
              color="bg-emerald-50"
            />
            <ToolLink 
              href="/lifestyle/budgeting" 
              icon={<Wallet className="h-5 w-5 text-green-600" />} 
              label="Budgeting" 
              desc="Multi-currency tracking"
              color="bg-green-50"
            />
            <ToolLink 
              href="/lifestyle/scheduler" 
              icon={<CalendarCheck2 className="h-5 w-5 text-blue-600" />} 
              label="Scheduler" 
              desc="Reminders & Alarms"
              color="bg-blue-50"
            />
            <ToolLink 
              href="/lifestyle/notes" 
              icon={<FileText className="h-5 w-5 text-purple-600" />} 
              label="Smart Notes" 
              desc="Cloud-synced ideas"
              color="bg-purple-50"
            />
            <ToolLink 
              href="/lifestyle/plans" 
              icon={<LayoutList className="h-5 w-5 text-primary" />} 
              label="Strategic Plans" 
              desc="Goal fulfillment flow"
              color="bg-primary/5"
            />
          </div>

          <div className="pt-2 mt-4 border-t border-dashed">
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="help" className="border-none">
                    <AccordionTrigger className="hover:no-underline py-2 group">
                        <div className="flex items-center gap-2">
                            <Info className="h-4 w-4 text-primary opacity-40 group-hover:opacity-100 transition-opacity" />
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100">Tool Instructions</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-2">
                        <HelpSnippet icon={<TrendingUp />} title="Appraisal" text="Calculate if an investment is worthwhile using NPV/IRR." />
                        <HelpSnippet icon={<Briefcase />} title="Business" text="Collaborative progress tracking with team roles." />
                        <HelpSnippet icon={<Wallet />} title="Finance" text="Log entries in USD/TZS. Conversions are high-precision." />
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          </div>

          <div className="pt-2">
            <Link href="/how-to-use" className="block group">
              <Button
                variant="ghost"
                className="w-full justify-between h-12 rounded-2xl bg-muted/30 hover:bg-muted"
              >
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-background flex items-center justify-center border shadow-sm">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-tighter italic">Service Guide</span>
                </div>
                <ChevronRight className="h-3 w-3 opacity-30 group-hover:opacity-100 transition-opacity" />
              </Button>
            </Link>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ToolLink({ href, icon, label, desc, color }: { href: string, icon: React.ReactNode, label: string, desc: string, color: string }) {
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
          <p className="text-sm font-black italic uppercase tracking-tighter leading-none mb-0.5">{label}</p>
          <p className="text-[9px] font-bold text-muted-foreground uppercase truncate opacity-60 tracking-wider">{desc}</p>
        </div>
      </div>
    </Link>
  );
}

function HelpSnippet({ icon, title, text }: any) {
    return (
        <div className="flex gap-3 px-1">
            <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 text-primary">{icon}</div>
            <div className="space-y-0.5">
                <p className="text-[10px] font-black uppercase italic tracking-tighter">{title}</p>
                <p className="text-[9px] font-medium leading-relaxed opacity-60">{text}</p>
            </div>
        </div>
    );
}
