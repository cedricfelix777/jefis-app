'use client';

import React, { useState } from 'react';
import { useOnDeviceTranslation } from '@/hooks/use-on-device-translation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    Languages, 
    Zap, 
    ArrowRight, 
    Loader2, 
    ShieldCheck, 
    MessageSquare,
    Globe,
    Sparkles,
    AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview High-Fidelity On-Device AI Translation Interface.
 * Demonstrates local neural processing for the Jefis Ecosystem.
 */
export function TranslationInterface() {
    const { isSupported, isModelLoading, translateText, error } = useOnDeviceTranslation();
    const { toast } = useToast();
    
    const [inputText, setInputText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [targetLang, setTargetLang] = useState<string | null>(null);

    const handleTranslate = async (to: string) => {
        if (!inputText.trim()) return;
        
        audioManager.vibrate(30);
        setTargetLang(to);
        
        try {
            const result = await translateText(inputText, 'en', to);
            setTranslatedText(result);
            audioManager.playSFX('victory');
        } catch (err: any) {
            toast({ 
                variant: 'destructive', 
                title: "Translation Pulse Failed", 
                description: err.message || "Ensure language models are synced." 
            });
        }
    };

    if (!isSupported) {
        return (
            <Card className="rounded-[2.5rem] border-dashed border-2 border-red-200 bg-red-50/10 p-8 text-center space-y-4">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto opacity-40" />
                <h3 className="text-xl font-black italic uppercase tracking-tighter text-red-600">Hardware Node Incompatible</h3>
                <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto italic">
                    "This browser node does not yet support on-device AI translation. Please use a modern Chromium-based browser for local neural processing."
                </p>
            </Card>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-primary/5 p-8 border-b">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                            <Languages className="h-6 w-6" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Neural Translator</CardTitle>
                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest opacity-60">On-Device Intelligence Core</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                    <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">English Input Node</Label>
                        <div className="relative group">
                            <MessageSquare className="absolute left-4 top-4 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Type English phrase here..."
                                className="pl-12 h-16 rounded-2xl bg-muted/30 border-none shadow-inner text-lg font-medium"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Button 
                            onClick={() => handleTranslate('es')}
                            disabled={isModelLoading || !inputText.trim()}
                            className="h-16 rounded-2xl font-black uppercase italic tracking-widest gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-xl"
                        >
                            {isModelLoading && targetLang === 'es' ? <Loader2 className="animate-spin h-5 w-5" /> : <Globe className="h-5 w-5" />}
                            To Spanish
                        </Button>
                        <Button 
                            onClick={() => handleTranslate('sw')}
                            disabled={isModelLoading || !inputText.trim()}
                            className="h-16 rounded-2xl font-black uppercase italic tracking-widest gap-2 bg-green-600 hover:bg-green-700 shadow-xl"
                        >
                            {isModelLoading && targetLang === 'sw' ? <Loader2 className="animate-spin h-5 w-5" /> : <Zap className="h-5 w-5" />}
                            To Swahili
                        </Button>
                    </div>

                    {isModelLoading && (
                        <div className="p-6 rounded-[2rem] bg-muted/20 border-2 border-dashed flex items-center justify-center gap-4 animate-in fade-in">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            <div className="text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest">Downloading AI Node</p>
                                <p className="text-[9px] font-bold text-muted-foreground italic">"Establishing local language model for target: {targetLang === 'es' ? 'Spanish' : 'Swahili'}"</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <AnimatePresence>
                {translatedText && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="space-y-4"
                    >
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary ml-4">Translation Archive</h3>
                        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-slate-900 text-white p-10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                                <Sparkles className="h-32 w-32" />
                            </div>
                            <div className="relative z-10 space-y-6 text-center">
                                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center mx-auto shadow-inner">
                                    <CheckCircle2 className="h-6 w-6 text-green-400" />
                                </div>
                                <p className="text-3xl font-black italic tracking-tighter leading-relaxed">
                                    "{translatedText}"
                                </p>
                                <div className="pt-6 border-t border-white/5 flex items-center justify-center gap-3">
                                    <ShieldCheck className="h-4 w-4 text-primary" />
                                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Verified Local Transmission Node</span>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function Label({ className, children }: { className?: string, children: React.ReactNode }) {
    return <label className={cn("text-sm font-medium", className)}>{children}</label>;
}
