'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, ArrowLeft, Loader2, Wallet, Calculator, Tag, Coins, Hash, ShieldCheck, Zap } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CURRENCIES } from '@/lib/filterConfig';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

const transactionSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  amount: z.coerce.number(),
  currency: z.string().default('TZS'),
  category: z.string().min(1, 'Category is required'),
  type: z.enum(['income', 'expense']),
  subdivision: z.enum(['cashInHand', 'cashAtBank', 'assets', 'other'], { required_error: 'Please select a status kind.' }),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

export default function NewTransactionPage() {
  const { toast } = useToast();
  const { user, firestore } = useFirebase() || {};
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const transactionsCollectionRef = useMemo(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'lifestyle', 'budgeting', 'entries');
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
      subdivision: 'cashInHand',
    }
  });
  
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  const unitPrice = useWatch({ control: form.control, name: 'unitPrice' });
  const entryType = useWatch({ control: form.control, name: 'type' });
  
  const { setValue, formState: { isSubmitting, isValid } } = form;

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
    if (!transactionsCollectionRef) {
        toast({ variant: 'destructive', title: 'Session Required', description: 'Please sign in to log financial data.' });
        return;
    }

    audioManager.vibrate(40);
    try {
        const newTransaction = {
            ...data,
            date: Timestamp.now(),
            userId: user?.uid,
            syncStatus: 'verified'
        };
        await addDocumentNonBlocking(transactionsCollectionRef, newTransaction);
        toast({ title: 'Transaction Logged! ✨', description: 'Financial ledger updated successfully.' });
        router.push('/lifestyle/budgeting');
    } catch (err) {
        toast({ variant: 'destructive', title: 'Sync Failed', description: 'Could not write to the financial node.' });
    }
  }

  if (!mounted) return null;

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
      <Button variant="ghost" onClick={() => router.back()} className="mb-8 rounded-full h-12 px-6 gap-2 hover:bg-primary/5">
        <ArrowLeft className="h-4 w-4" /> Back to Ledger
      </Button>

      <Card className="rounded-[2.5rem] shadow-2xl overflow-hidden border-none bg-card">
        <CardHeader className="bg-primary p-10 text-white text-center relative">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
                <Coins className="absolute -top-10 -right-10 h-48 w-48 rotate-12" />
            </div>
            <PlusCircle className="mx-auto h-12 w-12 mb-4 relative z-10" />
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter relative z-10">Add Transaction</CardTitle>
            <CardDescription className="text-white/80 font-medium relative z-10">Log your income or expenditure details into the Jefis Ecosystem.</CardDescription>
        </CardHeader>
        
        <CardContent className="p-0">
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-10 space-y-10">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <Label htmlFor="transaction-type" className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <Tag className="h-3 w-3" /> Entry Type
                        </Label>
                        <Controller control={form.control} name="type" render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger id="transaction-type" className="rounded-2xl h-14 bg-muted/40 border-none shadow-inner font-bold text-lg focus:ring-1 focus:ring-primary/20"><SelectValue /></SelectTrigger>
                                <SelectContent className="rounded-2xl">
                                    <SelectItem value="expense" className="rounded-xl">Expenditure (-)</SelectItem>
                                    <SelectItem value="income" className="rounded-xl">Income Inflow (+)</SelectItem>
                                </SelectContent>
                            </Select>
                        )} />
                    </div>
                    <div className="space-y-3">
                        <Label htmlFor="transaction-currency" className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <Coins className="h-3 w-3" /> Currency
                        </Label>
                        <Controller control={form.control} name="currency" render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger id="transaction-currency" className="rounded-2xl h-14 bg-muted/40 border-none shadow-inner font-bold focus:ring-1 focus:ring-primary/20">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl">
                                    {CURRENCIES.map(c => (
                                    <SelectItem key={c.code} value={c.code} className="rounded-xl">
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

                <div className="grid sm:grid-cols-2 gap-6 pt-2 border-t border-dashed">
                    <div className="space-y-3">
                        <Label htmlFor="transaction-subdivision" className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4" /> Asset Node
                        </Label>
                        <Controller control={form.control} name="subdivision" render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger id="transaction-subdivision" className="rounded-2xl h-14 bg-muted/40 border-none shadow-inner font-bold focus:ring-1 focus:ring-primary/20">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl">
                                    <SelectItem value="cashInHand" className="rounded-xl">Cash in Hand</SelectItem>
                                    <SelectItem value="cashAtBank" className="rounded-xl">Cash at Bank</SelectItem>
                                    <SelectItem value="assets" className="rounded-xl">Strategic Assets</SelectItem>
                                    <SelectItem value="other" className="rounded-xl">Other Node</SelectItem>
                                </SelectContent>
                            </Select>
                        )} />
                    </div>

                    <div className="space-y-3">
                        <Label htmlFor="transaction-category" className="text-xs font-black uppercase tracking-widest text-primary ml-1">Category</Label>
                        <Input id="transaction-category" {...form.register('category')} placeholder="e.g. Sales / Personal / Rent" className="rounded-2xl h-14 bg-muted/40 border-none shadow-inner font-bold px-6 focus-visible:ring-1 focus-visible:ring-primary/20" />
                    </div>
                </div>

                <div className="space-y-3">
                    <Label htmlFor="transaction-description" className="text-xs font-black uppercase tracking-widest text-primary ml-1">Brief Description</Label>
                    <Input id="transaction-description" {...form.register('description')} placeholder="Specific details about this entry..." className="rounded-2xl h-14 bg-muted/40 border-none shadow-inner font-bold text-lg px-6 focus-visible:ring-1 focus-visible:ring-primary/20" />
                </div>

                <div className="bg-primary/5 p-8 rounded-[2.5rem] border-2 border-dashed border-primary/20 space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <Label htmlFor="transaction-quantity" className="text-sm font-black uppercase tracking-tighter text-primary italic flex items-center gap-2">
                                <Hash className="h-4 w-4" /> Quantity
                            </Label>
                            <Input 
                                id="transaction-quantity"
                                {...form.register('quantity')} 
                                type="number" 
                                placeholder="1"
                                className="rounded-2xl h-16 bg-background border-2 border-primary/10 shadow-lg font-black text-2xl text-center focus-visible:ring-primary" 
                            />
                        </div>
                        <div className="space-y-3">
                            <Label htmlFor="transaction-unit-price" className="text-sm font-black uppercase tracking-tighter text-primary italic flex items-center gap-2">
                                <Calculator className="h-4 w-4" /> Unit Price
                            </Label>
                            <Input 
                                id="transaction-unit-price"
                                {...form.register('unitPrice')} 
                                type="number" 
                                step="any" 
                                placeholder="0.00"
                                className="rounded-2xl h-16 bg-background border-2 border-primary/10 shadow-lg font-black text-2xl text-center focus-visible:ring-primary" 
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-primary/10 text-center space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60">Position Adjustment</p>
                        <p className={cn("text-6xl font-black italic tracking-tighter animate-in zoom-in duration-500", entryType === 'income' ? 'text-green-600' : 'text-primary')}>
                            {entryType === 'income' ? '+' : '-'}{formatCurrency(quantity * unitPrice, form.getValues('currency'))}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 justify-center opacity-40">
                    <Zap className="h-3 w-3 text-primary" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Auto-Sync Protocol V1.0</span>
                </div>

                <Button type="submit" className="w-full h-18 rounded-2xl py-8 text-2xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.98]" disabled={isSubmitting || !isValid}>
                    {isSubmitting ? <Loader2 className="animate-spin" /> : "Verify & Archive Entry"}
                </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
