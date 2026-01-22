'use client';

import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type VerificationStatus = 'verified' | 'new' | 'unverified' | undefined;

interface VerificationBadgeProps {
  status: VerificationStatus;
  isLarge?: boolean;
}

export function VerificationBadge({ status, isLarge = false }: VerificationBadgeProps) {
  if (!status || status === 'unverified') {
    return null;
  }

  const badgeContent = {
    verified: {
      icon: <CheckCircle className={isLarge ? "h-5 w-5" : "h-4 w-4"} />,
      text: 'Verified Business',
      tooltip: 'This business has been verified by Simu Ze2.',
      variant: 'default',
      className: 'bg-blue-500 hover:bg-blue-600 text-white border-blue-500'
    },
    new: {
      icon: <AlertCircle className={isLarge ? "h-5 w-5" : "h-4 w-4"} />,
      text: 'New Business',
      tooltip: 'This business is new and has not been verified yet. Proceed with caution.',
      variant: 'secondary',
      className: 'bg-yellow-500 hover:bg-yellow-600 text-black border-yellow-500'
    },
  };

  const content = badgeContent[status];

  if (!content) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={content.variant as any} className={cn('gap-1', content.className, isLarge ? 'text-sm px-3 py-1' : '')}>
            {content.icon}
            {isLarge && <span>{content.text}</span>}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>{content.tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}