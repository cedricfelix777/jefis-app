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
    AlertCircle,
    Cloud,
    CheckCircle2,
    Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * @fileOverview High-Fidelity On-Device AI Translation Interface.
 * Demonstrates local neural processing for the Jefis Ecosystem.
 * Features: Local translation (en -> es/sw) and Cloud Archival (user_messages).
 */
export function TranslationInterface() {
    const { isSupported, isModelLoading, translateText, error: translationError } = useOnDeviceTranslation();
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    
    const [inputText, setInputText] = useState('');
    const [esTranslation, setEsTranslation] = useState('');
    const [swTranslation, setSwTranslation] = useState('');
    const [activeTranslationType, setActiveTranslationType] = useState<string | null>(null);
    const [isArchiving, setIsArchiving] = useState(false);

    /**
     * Executes local neural translation pulse.
     */
    const handleTranslate = async (to: string) => {
        if (!inputText.trim()) return;
        
        audioManager.vibrate(30);
        setActiveTranslationType(to);
        
        try {
            const result = await translateText(inputText, 'en', to);
            if (to === 'es') setEsTranslation(result);
            if (to === 'sw') setSwTranslation(result);
            
            audioManager.playSFX('victory');
            toast({ title: `Signal Translated: ${to.toUpperCase()} 🌿` });
        } catch (err: any) {
            toast({ 
                variant: 'destructive', 
                title: "Translation Pulse Failed", 
                description: err.message || "Ensure language models are synced." 
            });
        }
    };

    /**
     * Synchronizes translation results to the Jefis Cloud Archive.
     * Takes English source and available translations to create a unified Firestore node.
     */
    const handleArchiveTransmission = async () => {
        if (!user || !firestore || !inputText.trim()) {
            toast({ variant: 'destructive', title: "Archive Error", description: "Identity sync required to store data." });
            return;
        }

        setIsArchiving(true);
        audioManager.vibrate([50, 20, 50]);

        try {
            // Bundle local neural results for cloud ingestion
            const messageNode = {
                userId: user.uid,
                userName: user.displayName || "Member",
                english: inputText.trim(),
                spanish: esTranslation || null,
                swahili: swTranslation || null,
                timestamp: serverTimestamp(),
                nodeType: 'neural_translation_archive',
                status: 'verified'
            };

            // Non-blocking upload to 'user_messages' collection
            await addDocumentNonBlocking(collection(firestore, 'user_messages'), messageNode);
            
            toast({ 
                title: "Node Archived! ☁️✨", 
                description: "Transmission saved to user_messages log." 
            });
        } catch (err) {
            console.error("Cloud Archival Node Failure:", err);
            toast({ variant: 'destructive', title: "Sync Interrupted" });
        } finally {
            setIsArchiving(false);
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

    const hasResults = esTranslation || swTranslation;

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
                        <div className="flex justify-between items-end px-1">
                            <label className="text-[10px] font-black uppercase tracking-widest opacity-40">English Input Node</label>
                            <span className="text-[9px] font-bold opacity-30 uppercase">{inputText.length}/500</span>
                        </div>
                        <div className="relative group">
                            <MessageSquare className="absolute left-4 top-4 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Type English phrase here..."
                                maxLength={500}
                                className="pl-12 h-16 rounded-2xl bg-muted/30 border-none shadow-inner text-lg font-medium"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Button 
                            onClick={() => handleTranslate('es')}
                            disabled={isModelLoading || !inputText.trim()}
                            className="h-16 rounded-2xl font-black uppercase italic tracking-widest gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-xl transition-all active:scale-95"
                        >
                            {isModelLoading && activeTranslationType === 'es' ? <Loader2 className="animate-spin h-5 w-5" /> : <Globe className="h-5 w-5" />}
                            To Spanish
                        </Button>
                        <Button 
                            onClick={() => handleTranslate('sw')}
                            disabled={isModelLoading || !inputText.trim()}
                            className="h-16 rounded-2xl font-black uppercase italic tracking-widest gap-2 bg-green-600 hover:bg-green-700 shadow-xl transition-all active:scale-95"
                        >
                            {isModelLoading && activeTranslationType === 'sw' ? <Loader2 className="animate-spin h-5 w-5" /> : <Zap className="h-5 w-5" />}
                            To Swahili
                        </Button>
                    </div>

                    {isModelLoading && (
                        <div className="p-6 rounded-[2rem] bg-muted/20 border-2 border-dashed flex items-center justify-center gap-4 animate-in fade-in">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            <div className="text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest">Establishing AI Node</p>
                                <p className="text-[9px] font-bold text-muted-foreground italic">"Synchronizing local language model triplet..."</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <AnimatePresence>
                {hasResults && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="space-y-6"
                    >
                        <div className="flex items-center justify-between px-4">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Translation Archives</h3>
                            <div className="flex items-center gap-1.5 opacity-40">
                                <ShieldCheck className="h-3 w-3" />
                                <span className="text-[8px] font-black uppercase tracking-widest">End-to-End Local</span>
                            </div>
                        </div>

                        <div className="grid gap-4">
                            {esTranslation && (
                                <ResultCard label="Spanish Node" text={esTranslation} icon={<Globe className="h-4 w-4" />} />
                            )}
                            {swTranslation && (
                                <ResultCard label="Swahili Node" text={swTranslation} icon={<Zap className="h-4 w-4" />} />
                            )}
                        </div>

                        <div className="pt-4 px-2">
                            <Button 
                                onClick={handleArchiveTransmission}
                                disabled={isArchiving || !user}
                                className="w-full h-16 rounded-[1.8rem] bg-zinc-950 text-white border-2 border-primary/20 font-black uppercase italic tracking-widest gap-3 shadow-2xl hover:bg-zinc-900 transition-all active:scale-[0.98]"
                            >
                                {isArchiving ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Cloud className="h-5 w-5 text-primary" />
                                )}
                                {isArchiving ? "Syncing Transmission..." : "Archive to Jefis Cloud"}
                            </Button>
                            {!user && (
                                <p className="text-[9px] text-center mt-3 text-muted-foreground font-bold uppercase tracking-widest">Sign in to save this transmission to user_messages archive.</p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function ResultCard({ label, text, icon }: { label: string, text: string, icon: React.ReactNode }) {
    return (
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-slate-900 text-white p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                <Sparkles className="h-20 w-20" />
            </div>
            <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2 text-primary">
                    {icon}
                    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
                </div>
                <p className="text-2xl font-black italic tracking-tighter leading-relaxed">
                    "{text}"
                </p>
                <div className="pt-4 border-t border-white/5 flex items-center gap-2 opacity-30">
                    <CheckCircle2 className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Verified Local Transmission Node</span>
                </div>
            </div>
        </Card>
    );
}
