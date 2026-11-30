"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { 
    Languages, 
    Zap, 
    Loader2, 
    Globe, 
    MessageSquare,
    Copy,
    Check,
    Sparkles,
    ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * @fileOverview High-Performance Mirror Translation Node.
 * Utilizes public serverless endpoints for real-time English -> Spanish/Swahili translation.
 * 100% Free • No API Keys • No Model Downloads.
 */
export function TranslationMirror() {
  const [text, setText] = useState('');
  const [results, setResults] = useState<{ es: string; sw: string }>({ es: '', sw: '' });
  const [loading, setLoading] = useState<{ es: boolean; sw: boolean }>({ es: false, sw: false });
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const handleTranslate = async (target: 'es' | 'sw') => {
    if (!text.trim()) return;

    setLoading(prev => ({ ...prev, [target]: true }));
    audioManager.vibrate(20);

    try {
      // Use the Google public mirror node for maximum resilience
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      
      if (!response.ok) throw new Error('Ecosystem mirror busy');
      
      const data = await response.json();
      // Google API returns nested arrays: [[["translated", "source", ...]]]
      const translatedText = data[0][0][0];
      
      setResults(prev => ({ ...prev, [target]: translatedText }));
      toast({ title: `Translation Established: ${target.toUpperCase()} ✨` });
      audioManager.playSFX('pop');
    } catch (err) {
        // Double-tap backup: Lingva Mirror Node
        try {
            const lingvaUrl = `https://lingva.ml/api/v1/en/${target}/${encodeURIComponent(text)}`;
            const lRes = await fetch(lingvaUrl);
            const lData = await lRes.json();
            if (lData.translation) {
                setResults(prev => ({ ...prev, [target]: lData.translation }));
                toast({ title: `Secondary Sync: ${target.toUpperCase()} ✨` });
            } else {
                throw new Error();
            }
        } catch (f) {
            toast({ 
                variant: 'destructive', 
                title: "Transmission Failed", 
                description: "Public translation mirrors are currently unreachable. Check your signal." 
            });
        }
    } finally {
      setLoading(prev => ({ ...prev, [target]: false }));
    }
  };

  const handleCopy = (val: string, key: string) => {
      if (typeof window === 'undefined') return;
      navigator.clipboard.writeText(val);
      setCopied(key);
      audioManager.vibrate(10);
      setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
        <CardHeader className="bg-primary/5 p-10 border-b">
          <div className="flex items-center gap-4">
             <div className="h-14 w-14 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <Languages className="h-7 w-7" />
             </div>
             <div>
                <CardTitle className="text-3xl font-black italic uppercase tracking-tighter text-primary leading-none">Mirror Pulse</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest opacity-60 mt-1">Real-time Global Synchronization</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-10 space-y-10">
            <div className="space-y-3">
                <div className="flex justify-between items-end px-1">
                    <Label className="text-[10px] font-black uppercase opacity-40 tracking-widest ml-1">Source Input (English)</Label>
                    <span className="text-[9px] font-black text-muted-foreground opacity-30">{text.length}/1000</span>
                </div>
                <div className="relative group">
                    <MessageSquare className="absolute left-5 top-5 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors opacity-30" />
                    <textarea 
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Establish message coordinates..."
                        className="w-full min-h-[150px] pl-14 pt-5 rounded-[2rem] bg-muted/30 border-none shadow-inner text-xl font-medium placeholder:italic focus:ring-1 focus:ring-primary/20 transition-all resize-none"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button 
                    size="lg"
                    onClick={() => handleTranslate('es')} 
                    disabled={loading.es || !text.trim()}
                    className="h-16 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black uppercase italic tracking-widest gap-3 shadow-xl transition-all active:scale-95"
                >
                    {loading.es ? <Loader2 className="h-5 w-5 animate-spin"/> : <Globe className="h-5 w-5" />}
                    To Spanish Node
                </Button>
                <Button 
                    size="lg"
                    onClick={() => handleTranslate('sw')} 
                    disabled={loading.sw || !text.trim()}
                    className="h-16 rounded-2xl bg-green-600 hover:bg-green-700 font-black uppercase italic tracking-widest gap-3 shadow-xl transition-all active:scale-95"
                >
                    {loading.sw ? <Loader2 className="h-5 w-5 animate-spin"/> : <Zap className="h-5 w-5" />}
                    To Swahili Node
                </Button>
            </div>
            
            <div className="flex items-center justify-center gap-3 opacity-30 pt-4 border-t border-dashed">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                <p className="text-[9px] font-black uppercase tracking-[0.3em]">Encrypted Pulse • Public Mirror Pipeline</p>
            </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
          <AnimatePresence>
            {results.es && <ResultNode label="Spanish Archive" value={results.es} isCopied={copied === 'es'} onCopy={() => handleCopy(results.es, 'es')} />}
            {results.sw && <ResultNode label="Swahili Archive" value={results.sw} isCopied={copied === 'sw'} onCopy={() => handleCopy(results.sw, 'sw')} />}
          </AnimatePresence>
      </div>
    </div>
  );
}

function ResultNode({ label, value, isCopied, onCopy }: { label: string, value: string, isCopied: boolean, onCopy: () => void }) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
        >
            <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/10 bg-muted/5 group hover:bg-muted/10 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12 transition-transform group-hover:scale-110"><Sparkles className="h-20 w-20" /></div>
                <CardContent className="p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative z-10">
                    <div className="space-y-2 flex-1 min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary opacity-60 leading-none">{label}</p>
                        <p className="text-2xl font-black italic tracking-tighter leading-tight break-words">"{value}"</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={onCopy} className="rounded-full gap-2 border-primary/10 text-primary font-black uppercase text-[10px] h-9 px-5 shrink-0 bg-background/50 backdrop-blur-sm">
                        {isCopied ? <><Check className="h-3 w-3"/> Copied</> : <><Copy className="h-3 w-3"/> Copy</>}
                    </Button>
                </CardContent>
            </Card>
        </motion.div>
    );
}