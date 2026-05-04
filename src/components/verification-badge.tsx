
'use client';

import { Badge } from '@/components/ui/badge';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerificationBadgeProps {
  status: boolean;
  className?: string;
  isLarge?: boolean;
}

export function VerificationBadge({ status, className, isLarge }: VerificationBadgeProps) {
  if (!status) return null;

  return (
    <Badge 
      variant="secondary" 
      className={cn(
        "bg-green-500/10 text-green-600 border-green-500/20 gap-1 rounded-full font-black uppercase tracking-widest",
        isLarge ? "px-3 py-1 text-[10px]" : "px-2 py-0.5 text-[8px]",
        className
      )}
    >
      <CheckCircle2 className={isLarge ? "h-3.5 w-3.5" : "h-2.5 w-2.5"} />
      Verified
    </Badge>
  );
}
