'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, BarChart3, Wallet, Loader2, Coins, Activity } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, Timestamp, doc } from 'firebase/firestore';
import { useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CURRENCIES, RATES_IN_TZS } from '@/lib/filterConfig';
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

type Transaction = TransactionFormValues & {
  id: string;
  date: any;
};

export default function BudgetingPage() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState('TZS');
  const [mounted, setMounted] = useState(false);
  const { user, firestore } = useFirebase();

  useEffect(() => {
    setMounted(true);
    const initialDateStr = searchParams.get('date');
    if (initialDateStr) {
        setDate(new Date(`${initialDateStr}T00:00:00`));
    } else {
        setDate(new Date());
    }
  }, [searchParams]);

  const transactionsCollectionRef = useMemoFirebase(() => {
    const uid = user?.uid || 'guest-user';
    if (!firestore) return null;
    return collection(firestore, 'users', uid, 'transactions');
  }, [firestore, user]);
  
  const { data: rawTransactions, isLoading } = useCollection<Transaction>(transactionsCollectionRef);
  
  const transactions = useMemo(() => rawTransactions || [], [rawTransactions]);

  const convertValue = (amount: number, from: string, to: string) => {
    const amountInTZS = amount * (RATES_IN_TZS[from] || 1);
    return amountInTZS / (RATES_IN_TZS[to] || 1);
  };

  const formatCurrency = (val: number, code: string = displayCurrency) => {
      return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: code,
          minimumFractionDigits: code === 'UGX' || code === 'TZS' ? 0 : 2,
          maximumFractionDigits: code === 'UGX' || code === 'TZS' ? 0 : 2,
      }).format(val);
  };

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

  const getPeriodStats = (start: Date, end: Date) => {
    const periodTransactions = transactions.filter(t => {
      if (!t.date) return false;
      const tDate = t.date.toDate ? t.date.toDate() : new Date(t.date);
      return tDate >= start && tDate <= end;
    });

    const income = periodTransactions
        .filter(t => t.type === 'income')
        .reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
        
    const expenses = periodTransactions
        .filter(t => t.type === 'expense')
        .reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    
    return { income, expenses };
  };

  const now = new Date();
  const monthStats = useMemo(() => getPeriodStats(startOfMonth(now), endOfMonth(now)), [transactions, displayCurrency, mounted]);

  const dailyTransactions = useMemo(() => {
    if (!date) return [];
    const selectedDateStr = format(date, 'yyyy-MM-dd');
    return transactions.filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
        return format(tDate, 'yyyy-MM-dd') === selectedDateStr;
    });
  }, [transactions, date, mounted]);

  const { income, expenses, balance, subdivisions } = useMemo(() => {
    const incomeT = dailyTransactions.filter(t => t.type === 'income');
    const inc = incomeT.reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    const exp = dailyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    
    const calculateSub = (sub: string) => incomeT
        .filter(t => t.subdivision === sub || (sub === 'other' && !t.subdivision))
        .reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);

    const subs = {
        cashInHand: calculateSub('cashInHand'),
        cashAtBank: calculateSub('cashAtBank'),
        assets: calculateSub('assets'),
        other: calculateSub('other'),
    };
    return { income: inc, expenses: exp, balance: inc - exp, subdivisions: subs };
  }, [dailyTransactions, displayCurrency, mounted]);

  async function onSubmit(data: TransactionFormValues) {
    if (!date || !transactionsCollectionRef) return;

    try {
        const newTransaction = {
            ...data,
            date: Timestamp.fromDate(date),
            userId: user?.uid || 'guest-user',
        };
        await addDocumentNonBlocking(transactionsCollectionRef, newTransaction);
        toast({ title: 'Success!', description: 'Transaction saved to your budget.' });
        form.reset({ type: 'expense', quantity: 1, currency: 'TZS', description: '', category: '', unitPrice: 0 });
        setIsDialogOpen(false);
    } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save transaction.' });
    }
  }

  const deleteTransaction = (id: string) => {
    if (!transactionsCollectionRef) return;
    const docRef = doc(transactionsCollectionRef, id);
    deleteDocumentNonBlocking(docRef);
    toast({ title: 'Removed', description: 'Entry deleted successfully.' });
  };

  if (!mounted) return null;

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4 pb-24 space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
              <Wallet className="h-10 w-10" />
              Budgeting
            </h1>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground font-bold uppercase tracking-widest">
              <Badge variant="outline" className="text-green-600 border-green-200">Active</Badge>
              <span>Multi-Currency High Precision</span>
            </div>
          </div>
          <div className="h-10 border-l mx-2 hidden md:block" />
          <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Display Currency</p>
              <Select value={displayCurrency} onValueChange={setDisplayCurrency}>
                  <SelectTrigger className="h-9 w-32 rounded-full border-primary/20">
                      <SelectValue>
                          <div className="flex items-center gap-2">
                              <span>{CURRENCIES.find(c => c.code === displayCurrency)?.flag}</span>
                              <span className="font-bold">{displayCurrency}</span>
                          </div>
                      </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                      {CURRENCIES.map(c => (
                        <SelectItem key={c.code} value={c.code}>
                          <div className="flex items-center gap-2">
                            <span>{c.flag}</span>
                            <span>{c.code} - {c.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
              </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="shadow-xl rounded-full px-8 font-black uppercase italic tracking-widest">
                <PlusCircle className="mr-2 h-5 w-5" />
                New Entry
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 max-h-[90vh] flex flex-col">
                <div className="bg-primary p-6 text-white text-center shrink-0">
                    <PlusCircle className="mx-auto h-10 w-10 mb-2" />
                    <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Add Transaction</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium">Log your income or expenditure details.</DialogDescription>
                </div>
                <ScrollArea className="flex-1 overflow-y-auto">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="p-8 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Type</Label>
                                <Controller control={form.control} name="type" render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="expense">Expense (-)</SelectItem>
                                            <SelectItem value="income">Income (+)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Currency</Label>
                                <Controller control={form.control} name="currency" render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <SelectTrigger className="rounded-xl h-11">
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
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Description</Label>
                            <Input {...form.register('description')} placeholder="e.g., Office Supplies" className="rounded-xl h-11 bg-muted/30 border-none shadow-inner font-bold" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Category</Label>
                            <Input {...form.register('category')} placeholder="e.g., Logistics" className="rounded-xl h-11 bg-muted/30 border-none shadow-inner font-bold" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Quantity</Label>
                                <Input {...form.register('quantity')} type="number" className="rounded-xl h-11 bg-muted/30 border-none shadow-inner" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Unit Price</Label>
                                <Input {...form.register('unitPrice')} type="number" step="any" className="rounded-xl h-11 bg-muted/30 border-none shadow-inner" />
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-primary/5 border border-dashed border-primary/20 text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Total Calculated Amount</p>
                            <p className="text-2xl font-black italic tracking-tighter text-primary">{formatCurrency(quantity * unitPrice, form.getValues('currency'))}</p>
                        </div>
                        <DialogFooter className="pt-4">
                            <Button type="submit" className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-lg" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="animate-spin" /> : "Verify & Save Entry"}
                            </Button>
                        </DialogFooter>
                    </form>
                </ScrollArea>
            </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-primary/5 border-primary/20 overflow-hidden relative rounded-[2.5rem] shadow-xl">
          <div className="absolute top-0 right-0 p-4 opacity-5"><BarChart3 className="h-48 w-48" /></div>
          <CardHeader className="p-10 pb-4">
            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
              <Coins className="h-6 w-6 text-primary" />
              Ecosystem Summary
            </CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">{date ? format(date, 'PPPP') : 'Select a date'}</CardDescription>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-3 gap-6 p-10">
            <div className="bg-background/60 backdrop-blur-md p-8 rounded-[2rem] border shadow-inner text-center">
              <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Inflow / Income</p>
              <p className="text-3xl font-black text-green-600 truncate">{formatCurrency(income)}</p>
            </div>
            <div className="bg-background/60 backdrop-blur-md p-8 rounded-[2rem] border shadow-inner text-center">
              <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Outflow / Expenditures</p>
              <p className="text-3xl font-black text-red-500 truncate">{formatCurrency(expenses)}</p>
            </div>
            <div className="bg-background p-8 rounded-[2rem] border-4 border-primary shadow-2xl text-center ring-4 ring-primary/10">
              <p className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">Balance</p>
              <p className="text-3xl font-black truncate text-primary italic tracking-tighter">{formatCurrency(balance)}</p>
            </div>
          </CardContent>
          
          <div className="px-10 border-t pt-8">
            <div className="flex items-center gap-2 mb-6">
                <Activity className="h-4 w-4 text-primary" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Available Financial Status</h3>
            </div>
            <div className="pb-10 grid grid-cols-2 lg:grid-cols-4 gap-6 bg-muted/5 backdrop-blur-sm">
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">CASH</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.cashInHand)}</span></div>
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">BANK</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.cashAtBank)}</span></div>
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">ASSETS</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.assets)}</span></div>
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">OTHER</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.other)}</span></div>
            </div>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] shadow-xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-black italic uppercase tracking-widest flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-primary" />
              Calendar Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
             <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md w-full" weekStartsOn={1} />
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-card">
        <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-10">
          <CardTitle className="font-black italic uppercase tracking-tighter text-2xl">Financial Ledger</CardTitle>
          <Badge variant="outline" className="font-black px-6 py-1.5 rounded-full border-primary/20 text-primary uppercase italic tracking-tighter bg-background shadow-sm">{date ? format(date, 'MMM dd, yyyy') : '...'}</Badge>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader><TableRow className="bg-muted/10 border-none"><TableHead className="py-6 pl-10 uppercase text-[10px] font-black tracking-widest">Description</TableHead><TableHead className="uppercase text-[10px] font-black tracking-widest">Category</TableHead><TableHead className="text-right uppercase text-[10px] font-black tracking-widest">Native Value</TableHead><TableHead className="text-right pr-10 uppercase text-[10px] font-black tracking-widest">In {displayCurrency}</TableHead><TableHead className="w-12"></TableHead></TableRow></TableHeader>
                <TableBody>
                    {isLoading ? <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground h-48 italic font-bold">Synchronizing Ledger...</TableCell></TableRow> : dailyTransactions.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground h-64 flex flex-col items-center justify-center gap-4">
                        <Wallet className="h-10 w-10 opacity-10" />
                        <p className="italic font-bold opacity-30 text-sm tracking-widest uppercase">No entries logged for this period.</p>
                    </TableCell></TableRow> : dailyTransactions.map(t => (
                        <TableRow key={t.id} className="group border-muted/20 hover:bg-muted/5 transition-colors">
                            <TableCell className="font-bold py-6 pl-10 text-lg">
                                {t.description}
                                <div className="flex items-center gap-2 mt-1">
                                    {t.type === 'income' ? <Badge className="bg-green-600 text-white rounded-full text-[8px] font-black h-4">Inflow</Badge> : <Badge className="bg-red-500 text-white rounded-full text-[8px] font-black h-4">Outflow</Badge>}
                                    <span className="text-[10px] font-black uppercase text-muted-foreground opacity-40 italic">Transaction ID: {t.id.substring(0, 8)}</span>
                                </div>
                            </TableCell>
                            <TableCell><span className="text-[10px] font-black uppercase tracking-widest bg-muted/40 px-3 py-1 rounded-full border">{t.category}</span></TableCell>
                            <TableCell className="text-right font-mono text-xs opacity-60 italic">{formatCurrency(t.amount, t.currency || 'TZS')}</TableCell>
                            <TableCell className={cn("text-right font-black text-xl pr-10 italic tracking-tighter", t.type === 'income' ? 'text-green-600' : 'text-red-500')}>
                                {t.type === 'income' ? '+' : '-'}{formatCurrency(convertValue(t.amount, t.currency || 'TZS', displayCurrency))}
                            </TableCell>
                            <TableCell className="pr-6"><Button variant="ghost" size="icon" className="h-10 w-10 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 hover:text-red-500" onClick={() => deleteTransaction(t.id)}><Trash2 className="h-5 w-5" /></Button></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
