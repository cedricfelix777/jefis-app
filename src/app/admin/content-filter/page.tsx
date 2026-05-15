'use client';

import React, { useState, useEffect } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Filter, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  X, 
  AlertTriangle,
  Info,
  Loader2,
  Lock,
  Search
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * @fileOverview Content filtering engine management.
 */
export default function ContentFilterPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [newWord, setNewWord] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filterRef = useMemoFirebase(() => (firestore ? doc(firestore, 'config', 'contentFilter') : null), [firestore]);
  const { data: filterConfig, isLoading } = useDoc<any>(filterRef);

  const bannedWords = filterConfig?.bannedWords || [];

  const handleAddWord = async () => {
    if (!newWord.trim() || !filterRef) return;
    const word = newWord.trim().toLowerCase();
    if (bannedWords.includes(word)) {
      toast({ title: "Duplicate Word", description: "This term is already filtered." });
      return;
    }
    const updated = [...bannedWords, word].sort();
    await setDoc(filterRef, { bannedWords: updated }, { merge: true });
    setNewWord('');
    toast({ title: "Word Registry Updated ✨" });
  };

  const handleRemoveWord = async (word: string) => {
    if (!filterRef) return;
    const updated = bannedWords.filter((w: string) => w !== word);
    await setDoc(filterRef, { bannedWords: updated }, { merge: true });
    toast({ title: "Term Removed" });
  };

  const filteredList = bannedWords.filter((w: string) => w.includes(searchQuery.toLowerCase()));

  if (isLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header>
        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Content Filter</h1>
        <p className="text-muted-foreground font-medium">Manage restricted terms and automated safety policies.</p>
      </header>

      <div className="grid lg:grid-cols-5 gap-10">
        {/* Left Side: Controls */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b">
               <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                 <Plus className="h-6 w-6 text-primary" />
                 Add Restricted Term
               </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">New Keyword</Label>
                <div className="flex gap-2">
                  <Input 
                    value={newWord} 
                    onChange={e => setNewWord(e.target.value)} 
                    placeholder="Enter term..." 
                    className="h-12 rounded-xl"
                  />
                  <Button size="icon" className="h-12 w-12 rounded-xl shadow-lg" onClick={handleAddWord} disabled={!newWord.trim()}><Plus /></Button>
                </div>
              </div>

              <div className="p-6 rounded-[2rem] bg-amber-50 border border-amber-200 flex items-start gap-4">
                 <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                 <p className="text-xs font-bold text-amber-900/80 leading-relaxed italic">
                   Filtered terms are automatically masked in Chatrooms and Comments. High-frequency use of these terms flags the user for administrative review.
                 </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 text-white border-none rounded-[2rem] p-8 shadow-2xl space-y-4">
             <div className="flex items-center gap-3">
                <Lock className="h-6 w-6 text-primary" />
                <h4 className="text-xl font-black italic uppercase tracking-tighter">Policy Guard</h4>
             </div>
             <div className="space-y-3">
                <PolicyItem label="Auto-Masking" status="Active" />
                <PolicyItem label="User Warning" status="Enabled" />
                <PolicyItem label="Admin Notification" status="Every 5 hits" />
             </div>
          </Card>
        </div>

        {/* Right Side: List */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
            <CardHeader className="p-8 pb-4">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h3 className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                    <Filter className="h-5 w-5 text-primary" /> Term Registry
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search filtered words..." 
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="pl-10 h-10 rounded-full border-none bg-muted shadow-inner"
                    />
                  </div>
               </div>
            </CardHeader>
            <CardContent className="p-8">
              <ScrollArea className="h-[400px]">
                <div className="flex flex-wrap gap-2">
                   {filteredList.map((word: string) => (
                     <div key={word} className="bg-muted p-2 pl-4 pr-1 rounded-xl border flex items-center gap-3 group hover:border-primary/20 transition-all">
                        <span className="font-bold text-sm">{word}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-lg text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleRemoveWord(word)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                     </div>
                   ))}
                   {filteredList.length === 0 && (
                     <div className="w-full py-20 text-center opacity-20 italic">No terms matched your search.</div>
                   )}
                </div>
              </ScrollArea>
              <div className="mt-8 pt-6 border-t border-dashed flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40">
                 <span>Total Registry: {bannedWords.length} words</span>
                 <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> System Standard v1.0</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PolicyItem({ label, status }: any) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5">
      <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{label}</span>
      <span className="text-[10px] font-black uppercase text-primary italic tracking-tighter">{status}</span>
    </div>
  )
}

function Label({ className, ...props }: any) {
  return <label className={cn("text-sm font-medium", className)} {...props} />
}
