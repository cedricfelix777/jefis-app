
'use client';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from './ui/button';
import { CalendarCheck2, Sparkles, Wallet, FileText, LayoutList } from 'lucide-react';
import Link from 'next/link';

export function LifestyleWidget() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="default"
          className="h-14 w-14 rounded-full shadow-lg"
        >
          <Sparkles className="h-7 w-7" />
          <span className="sr-only">Open Lifestyle Tools</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Lifestyle Tools</h4>
            <p className="text-sm text-muted-foreground">
              Your personal toolkit for daily life.
            </p>
          </div>
          <div className="grid gap-2">
            <Link href="/lifestyle/budgeting" className="block">
              <Button
                variant="ghost"
                className="w-full justify-start"
              >
                <Wallet className="mr-2 h-4 w-4" />
                Budgetting
              </Button>
            </Link>
             <Link href="/lifestyle/scheduler" className="block">
              <Button
                variant="ghost"
                className="w-full justify-start"
              >
                <CalendarCheck2 className="mr-2 h-4 w-4" />
                Scheduler
              </Button>
            </Link>
            <Link href="/lifestyle/notes" className="block">
              <Button
                variant="ghost"
                className="w-full justify-start"
              >
                <FileText className="mr-2 h-4 w-4" />
                Notes
              </Button>
            </Link>
            <Link href="/lifestyle/plans" className="block">
              <Button
                variant="ghost"
                className="w-full justify-start text-primary font-bold"
              >
                <LayoutList className="mr-2 h-4 w-4" />
                Strategic Plans
              </Button>
            </Link>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
