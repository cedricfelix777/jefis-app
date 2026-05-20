
'use client';

import React, { useState } from 'react';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, TrendingUp, TrendingDown, FileEdit, Loader2, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function DataEntryForm({ groupId, onSync }: { groupId: string, onSync: () => void }) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>('income');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !firestore) return;
    
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const amount = Number(formData.get('amount'));
    const desc = formData.get('description') as string;

    if (!desc || amount <= 0) {
      toast({ variant: 'destructive', title: "Validation Error", description: "Please provide a description and valid amount." });
      setLoading(false);
      return;
    }

    try {
      const entriesRef = collection(firestore, 'business_groups', groupId, 'entries');
      const newEntry = {
        date: formData.get('date'),
        description: desc,
        category: formData.get('category'),
        amount,
        type,
        status: 'completed',
        memberId: user.uid,
        memberName: user.displayName || 'Collaborator',
        timestamp: serverTimestamp(),
        action: 'created'
      };

      await addDocumentNonBlocking(entriesRef, newEntry);
      
      // Auto-backup to localStorage
      const backup = JSON.parse(localStorage.getItem('jefis-bp-backup') || '[]');
      localStorage.setItem('jefis-bp-backup', JSON.stringify([newEntry, ...backup].slice(0, 100)));

      toast({ title: "Entry Verified ✨", description: "Data synced and backed up locally." });
      onSync();
      (e.target as HTMLFormElement).reset();
    } catch (e) {
      toast({ variant: 'destructive', title: "Sync Failure" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
      <CardHeader className="bg-primary/5 p-8 border-b">
        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
          <FileEdit className="h-6 w-6 text-primary" />
          Data Input
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex gap-2 p-1 bg-muted rounded-2xl">
             <button 
                type="button" 
                onClick={() => setType('income')}
                className={cn(
                    "flex-1 h-11 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all",
                    type === 'income' ? "bg-background text-green-600 shadow-sm" : "text-muted-foreground opacity-60"
                )}
             >
                <TrendingUp className="h-3 w-3" /> Income
             </button>
             <button 
                type="button" 
                onClick={() => setType('expense')}
                className={cn(
                    "flex-1 h-11 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all",
                    type === 'expense' ? "bg-background text-red-600 shadow-sm" : "text-muted-foreground opacity-60"
                )}
             >
                <TrendingDown className="h-3 w-3" /> Expense
             </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Event Date</Label>
              <Input name="date" type="date" required className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Category</Label>
              <Input name="category" placeholder="e.g. Sales, Logistics" required className="h-12 rounded-xl" />
            </div>
          </div>

          <div className="space-y-2">
             <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Detailed Description</Label>
             <Textarea name="description" placeholder="Specify details of this entry..." required className="min-h-[100px] rounded-xl" />
          </div>

          <div className="space-y-2">
             <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Amount (TZS)</Label>
             <Input name="amount" type="number" step="any" placeholder="0.00" required className="h-16 text-3xl font-black italic tracking-tighter rounded-2xl bg-muted/40 border-none shadow-inner px-6 text-primary" />
          </div>

          <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <><Plus className="mr-2 h-5 w-5" /> Deploy Entry</>}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
