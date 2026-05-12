'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';
import { ReportDialog } from './report-dialog';
import { cn } from '@/lib/utils';

interface ReportButtonProps {
    reportedUserId: string;
    contentId?: string;
    contentType?: 'post' | 'comment' | 'profile' | 'listing';
    className?: string;
    variant?: 'ghost' | 'outline' | 'default';
}

/**
 * @fileOverview Universal Reporting entry point for the Jefis Ecosystem.
 */
export function ReportButton({ 
    reportedUserId, 
    contentId, 
    contentType = 'profile', 
    className,
    variant = 'ghost'
}: ReportButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button
                variant={variant}
                size="sm"
                onClick={() => setIsOpen(true)}
                className={cn("gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full", className)}
            >
                <ShieldAlert className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Report Misconduct</span>
            </Button>

            <ReportDialog 
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                reportedUserId={reportedUserId}
                reportedContentId={contentId}
                reportedContentType={contentType}
            />
        </>
    );
}
