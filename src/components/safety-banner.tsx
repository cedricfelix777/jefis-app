
'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, X, Info, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SafetyBanner() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const isDismissed = sessionStorage.getItem('jefis-safety-dismissed');
        if (!isDismissed) setIsVisible(true);
    }, []);

    const dismiss = () => {
        setIsVisible(false);
        sessionStorage.setItem('jefis-safety-dismissed', 'true');
    };

    if (!isVisible) return null;

    return (
        <div className="relative group animate-in slide-in-from-top duration-500">
            <div className="bg-amber-500 text-white p-4 sm:p-6 rounded-[2.5rem] shadow-xl overflow-hidden relative border-4 border-white/20">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                    <ShieldAlert className="h-32 w-32" />
                </div>
                
                <div className="flex items-center gap-4 relative z-10">
                    <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md shrink-0">
                        <Zap className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0 pr-8">
                        <h4 className="text-lg font-black italic uppercase tracking-tighter">Ecosystem Awareness</h4>
                        <p className="text-xs font-bold opacity-90 leading-relaxed uppercase tracking-tighter">
                            Beware of fake listings or false prices. Always use the <span className="underline">Report button</span> to flag suspicious content to Jefis Security.
                        </p>
                    </div>
                </div>

                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={dismiss}
                    className="absolute top-2 right-2 rounded-full text-white hover:bg-white/10"
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
