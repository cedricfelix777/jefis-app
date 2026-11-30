"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Send, Loader2, FileText, CheckCircle2, User, Phone, Mail, Clock, X, Sparkles, Zap } from 'lucide-react';
import { useFirebase, addDocumentNonBlocking, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, query, where, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';

interface RFQItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  description: string;
}

export function RFQRequestModal({ product, children }: { product: any, children: React.ReactNode }) {
  const { user, firestore } = useFirebase() || {};
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [items, setItems] = useState<RFQItem[]>([
    { id: Math.random().toString(36).substring(7), name: `${product.brand || ''} ${product.model || ''}`, quantity: 1, unit: 'piece', description: '' }
  ]);

  const handleSend = async () => {
    if (!user || !firestore) return;
    setIsLoading(true);
    try {
      await addDocumentNonBlocking(collection(firestore, 'quotationRequests'), {
        requesterId: user.uid,
        itemsRequested: items,
        createdAt: serverTimestamp(),
        status: 'pending'
      });
      toast({ title: "Request Sent! 🚀" });
      setIsOpen(false);
    } catch (e) { toast({ variant: 'destructive', title: "Sync Failed" }); }
    finally { setIsLoading(false); }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl p-0 overflow-hidden rounded-[2.5rem] bg-card">
        <DialogHeader className="bg-primary p-8 text-white">
          <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">Request Quote</DialogTitle>
          <DialogDescription className="sr-only">Submit a formal request for quotation node.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] p-8 space-y-6">
            <div className="grid gap-4">
                {items.map(i => (
                    <Card key={i.id} className="rounded-2xl border-dashed">
                        <CardContent className="p-4 flex items-center justify-between">
                            <span className="font-bold">{i.name}</span>
                            <Zap className="h-4 w-4 text-primary" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </ScrollArea>
        <DialogFooter className="p-8 border-t">
          <Button onClick={handleSend} disabled={isLoading} className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest bg-primary text-white">
            {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : "Deploy Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
