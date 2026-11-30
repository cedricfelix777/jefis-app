"use client";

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
    showLabel?: boolean;
}

/**
 * @fileOverview Universal Reporting entry point for the Jefis Ecosystem.
 * Updated with showLabel protocol for high-density grid layouts.
 */
export function ReportButton({ 
    reportedUserId, 
    contentId, 
    contentType = 'profile', 
    className,
    variant = 'ghost',
    showLabel = true
}: ReportButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(true); }}
                className={cn(
                    "flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full transition-all active:scale-95", 
                    className
                )}
            >
                <ShieldAlert className="h-4 w-4" />
                {showLabel && <span className="text-[10px] font-black uppercase tracking-widest">Report Misconduct</span>}
            </button>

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
