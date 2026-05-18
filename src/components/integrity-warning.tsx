
'use client';

import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface IntegrityWarningProps {
    onCheckedChange: (checked: boolean) => void;
    checked: boolean;
    className?: string;
}

export function IntegrityWarning({ onCheckedChange, checked, className }: IntegrityWarningProps) {
    return (
        <div className={cn("space-y-4 p-6 rounded-[2rem] bg-amber-50 border-2 border-amber-200 shadow-sm", className)}>
            <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                    <h3 className="font-black italic uppercase tracking-tighter text-amber-900">Publisher Integrity Protocol</h3>
                    <p className="text-xs font-bold text-amber-800/80 leading-relaxed uppercase">
                        The Jefis Ecosystem has zero tolerance for fake listings, misleading prices, or fraudulent offers.
                    </p>
                </div>
            </div>
            
            <div className="flex items-center space-x-3 bg-white/60 p-4 rounded-2xl border border-amber-200/50">
                <Checkbox 
                    id="integrity-check" 
                    checked={checked} 
                    onCheckedChange={(v) => onCheckedChange(!!v)}
                    className="h-6 w-6 rounded-lg data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600"
                />
                <Label htmlFor="integrity-check" className="text-xs font-black uppercase tracking-widest text-amber-900 cursor-pointer">
                    I confirm this listing is accurate and authentic
                </Label>
            </div>
        </div>
    );
}
