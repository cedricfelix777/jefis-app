'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, ArrowLeft, Loader2, Wallet } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CURRENCIES } from '@/lib/filterConfig';
import { ScrollArea } from '@/components/ui/scroll-area';

const transactionSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  amount: z.coerce.number(),
  currency: z.string().default('TZS'),
  category: z.string().min(1, 'Category is required'),
  type: z.enum(['income', 'expense']),
  subdivision: z.enum(['cashInHand', 'cashAtBank', 'assets', 'other']).optional(),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

export default function NewTransactionPage() {
  const { toast } = useToast();
  const { user, firestore } = useFirebase();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const transactionsCollectionRef = useMemo(() => {
    const uid = user?.uid || 'guest-user';
    if (!firestore) return null;
    return collection(firestore, 'users', uid, 'transactions');
  }, [firestore, user]);

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
      quantity: 1,
      currency: 'TZS',
      description: '',
      category: '',
      unitPrice: 0,
      amount: 0,
    }
  });
  
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  const unitPrice = useWatch({ control: form.control, name: 'unitPrice' });
  const { setValue, formState: { isSubmitting } } = form;

  useEffect(() => {
    const total = (Number(quantity) || 0) * (Number(unitPrice) || 0);
    setValue('amount', total, { shouldValidate: true });
  }, [quantity, unitPrice, setValue]);

  const formatCurrency = (val: number, code: string) => {
      return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: code,
          minimumFractionDigits: code === 'UGX' || code === 'TZS' ? 0 : 2,
          maximumFractionDigits: code === 'UGX' || code === 'TZS' ? 0 : 2,
      }).format(val);
  };

  async function onSubmit(data: TransactionFormValues) {
    if (!transactionsCollectionRef) return;

    try {
        const newTransaction = {
            ...data,
            date: Timestamp.now(),
            userId: user?.uid || 'guest-user',
        };
        await addDocumentNonBlocking(transactionsCollectionRef, newTransaction);
        toast({ title: 'Success!', description: 'Transaction saved to your budget.' });
        router.push('/lifestyle/budgeting');
    } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save transaction.' });
    }
  }

  if (!mounted) return null;

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
      <Button variant="ghost" onClick={() => router.back()} className="mb-8 rounded-full h-12 px-6 gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to Ledger
      </Button>

      <Card className="rounded-[2.5rem] shadow-2xl overflow-hidden border-none bg-card">
        <CardHeader className="bg-primary p-10 text-white text-center">
            <PlusCircle className="mx-auto h-12 w-12 mb-4" />
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Add Transaction</CardTitle>
            <CardDescription className="text-white/80 font-medium">Log your income or expenditure details into the Jefis Ecosystem.</CardDescription>
        </CardHeader>
        
        <CardContent className="p-0">
            <ScrollArea className="max-h-[70vh]">
                <form onSubmit={form.handleSubmit(onSubmit)} className="p-10 space-y-8">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Entry Type</Label>
                            <Controller control={form.control} name="type" render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="expense">Expenditure (-)</SelectItem>
                                        <SelectItem value="income">Income Inflow (+)</SelectItem>
                                    </SelectContent>
                                </Select>
                            )} />
                        </div>
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Native Currency</Label>
                            <Controller control={form.control} name="currency" render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold">
                                    <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CURRENCIES.map(c => (
                                        <SelectItem key={c.code} value={c.code}>
                                            <div className="flex items-center gap-2">
                                            <span>{c.flag}</span>
                                            <span>{c.code}</span>
                                            </div>
                                        </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )} />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Brief Description</Label>
                        <Input {...form.register('description')} placeholder="e.g., Office Supplies / Client Payment" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold text-lg" />
                    </div>

                    <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Financial Category</Label>
                        <Input {...form.register('category')} placeholder="e.g., Logistics / Sales / Personal" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-bold" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Quantity</Label>
                            <Input {...form.register('quantity')} type="number" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-black text-xl text-center" />
                        </div>
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Unit Price</Label>
                            <Input {...form.register('unitPrice')} type="number" step="any" className="rounded-2xl h-14 bg-muted/30 border-none shadow-inner font-black text-xl text-center" />
                        </div>
                    </div>

                    <div className="p-8 rounded-[2rem] bg-primary/5 border-2 border-dashed border-primary/20 text-center space-y-2">
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">Aggregate Total</p>
                        <p className="text-5xl font-black italic tracking-tighter text-primary">{formatCurrency(quantity * unitPrice, form.getValues('currency'))}</p>
                    </div>

                    <Button type="submit" className="w-full h-16 rounded-2xl text-xl font-black uppercase italic tracking-widest shadow-xl shadow-primary/20" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="animate-spin" /> : "Verify & Archive Entry"}
                    </Button>
                </form>
            </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}