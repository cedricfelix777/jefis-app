'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import { 
    Globe, 
    Users, 
    Lock, 
    ShieldCheck,
    ChevronDown
} from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from '@/lib/utils';

export type AudienceType = 'everyone' | 'followers' | 'private';

interface AudienceSelectorProps {
    value: AudienceType;
    onChange: (value: AudienceType) => void;
    className?: string;
}

/**
 * @fileOverview Universal Audience Selector for Jefis.
 * Controls who can see published content (Everyone, Followers, or Private).
 */
export function AudienceSelector({ value, onChange, className }: AudienceSelectorProps) {
    return (
        <div className={cn("space-y-2", className)}>
            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visible To</Label>
            <Select value={value} onValueChange={(v) => onChange(v as AudienceType)}>
                <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold">
                    <SelectValue placeholder="Select Audience" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl p-2 shadow-2xl">
                    <SelectItem value="everyone" className="rounded-xl py-3">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                                <Globe className="h-4 w-4" />
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="font-black italic uppercase tracking-tighter text-sm">Everyone</span>
                                <span className="text-[10px] opacity-60">Visible to all Jefis members</span>
                            </div>
                        </div>
                    </SelectItem>
                    <SelectItem value="followers" className="rounded-xl py-3">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                                <Users className="h-4 w-4" />
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="font-black italic uppercase tracking-tighter text-sm">Followers Only</span>
                                <span className="text-[10px] opacity-60">Only your circle can see this</span>
                            </div>
                        </div>
                    </SelectItem>
                    <SelectItem value="private" className="rounded-xl py-3">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                                <Lock className="h-4 w-4" />
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="font-black italic uppercase tracking-tighter text-sm">Private</span>
                                <span className="text-[10px] opacity-60">Only visible to you (Vaulted)</span>
                            </div>
                        </div>
                    </SelectItem>
                </SelectContent>
            </Select>
            <div className="flex items-center gap-1.5 px-1 opacity-40">
                <ShieldCheck className="h-3 w-3 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest">Privacy Protocol 1.0</span>
            </div>
        </div>
    );
}
