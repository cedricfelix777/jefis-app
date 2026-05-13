'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PlusCircle, Trash2, TrendingUp, BarChart3, CloudUpload, CheckCircle2, CalendarDays, Wallet, PieChart as PieIcon, Loader2, Info, Coins, ArrowRightLeft } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, eachDayOfInterval, isSameDay, subDays } from 'date-fns';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, Timestamp, doc } from 'firebase/firestore';
import { useSearchParams } from 'next/navigation';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { CURRENCIES, RATES_IN_TZS } from '@/lib/filterConfig';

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
    if (!firestore) return null;
    const uid = user?.uid || 'guest-user';
    return collection(firestore, 'users', uid, 'transactions');
  }, [firestore, user]);
  
  const { data: rawTransactions, isLoading } = useCollection<Transaction>(transactionsCollectionRef);
  
  const transactions = useMemo(() => rawTransactions || [], [rawTransactions]);

  const convertValue = (amount: number, from: string, to: string) => {
    const amountInTZS = amount * (RATES_IN_TZS[from] || 1);
    return amountInTZS / (RATES_IN_TZS[to] || 1);
  };

  const formatCurrency = (val: number, code: string = displayCurrency) => {
      const isExtremelySmall = val > 0 && val < 0.01;
      const precision = isExtremelySmall ? 6 : (code === 'UGX' || code === 'TZS' ? 0 : 2);
      
      return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: code,
          minimumFractionDigits: precision,
          maximumFractionDigits: precision,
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
  const { setValue, formState: { errors, isSubmitting } } = form;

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
    
    const days = eachDayOfInterval({ start, end });
    const trendData = days.map(d => {
      const dayT = periodTransactions.filter(t => {
        const tDate = t.date.toDate ? t.date.toDate() : new Date(t.date);
        return isSameDay(tDate, d);
      });
      return {
        name: format(d, 'MMM dd'),
        income: dayT.filter(t => t.type === 'income').reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0),
        expense: dayT.filter(t => t.type === 'expense').reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0),
      };
    });

    return { income, expenses, trendData };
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
        toast({ title: 'Success!', description: 'Transaction saved to your cloud storage.' });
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
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground font-medium">
              <CheckCircle2 className="h-3 w-3 text-green-500" />
              <span>Multi-Currency High Precision Active</span>
            </div>
          </div>
          <div className="h-10 border-l mx-2 hidden md:block" />
          <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Display Currency</p>
              <Select value={displayCurrency} onValueChange={setDisplayCurrency}>
                  <SelectTrigger className="h-8 w-32 rounded-full">
                      <SelectValue>
                          <div className="flex items-center gap-2">
                              <span>{CURRENCIES.find(c => c.code === displayCurrency)?.flag}</span>
                              <span>{displayCurrency}</span>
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
                <Button size="lg" className="shadow-lg rounded-full px-8">
                <PlusCircle className="mr-2 h-5 w-5" />
                New Entry
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-[2rem]">
                <DialogHeader>
                <DialogTitle>Add Transaction</DialogTitle>
                <DialogDescription>Log an income or expense for {date ? format(date, 'PPP') : 'today'}.</DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Type</Label>
                        <Controller control={form.control} name="type" render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="expense">Expense (-)</SelectItem>
                                    <SelectItem value="income">Income (+)</SelectItem>
                                </SelectContent>
                            </Select>
                        )} />
                    </div>
                    <div className="space-y-2">
                        <Label>Currency</Label>
                        <Controller control={form.control} name="currency" render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger className="rounded-xl">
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
                    <Label>Description</Label>
                    <Input {...form.register('description')} placeholder="e.g., Office Rent" className="rounded-xl h-11" />
                </div>
                <div className="space-y-2">
                    <Label>Category</Label>
                    <Input {...form.register('category')} placeholder="e.g., Business" className="rounded-xl h-11" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Qty</Label>
                        <Input {...form.register('quantity')} type="number" className="rounded-xl h-11" />
                    </div>
                    <div className="space-y-2">
                        <Label>Unit Price</Label>
                        <Input {...form.register('unitPrice')} type="number" step="any" className="rounded-xl h-11" />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" className="w-full h-12 rounded-xl" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="animate-spin" /> : "Save Transaction"}
                    </Button>
                </DialogFooter>
                </form>
            </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-primary/5 border-primary/20 overflow-hidden relative rounded-[2.5rem]">
          <div className="absolute top-0 right-0 p-4 opacity-5"><TrendingUp className="h-32 w-32" /></div>
          <CardHeader className="p-8 pb-4">
            <CardTitle className="flex items-center gap-2 font-black italic uppercase tracking-tighter">
              <BarChart3 className="h-5 w-5 text-primary" />
              Ecosystem Summary
            </CardTitle>
            <CardDescription>{date ? format(date, 'PPP') : 'Select a date below'}</CardDescription>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-3 gap-6 p-8">
            <div className="bg-background/60 p-6 rounded-3xl border border-primary/10 shadow-sm text-center">
              <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Income</p>
              <p className="text-2xl font-black text-green-600 truncate">{formatCurrency(income)}</p>
            </div>
            <div className="bg-background/60 p-6 rounded-3xl border border-primary/10 shadow-sm text-center">
              <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Expense</p>
              <p className="text-2xl font-black text-red-500 truncate">{formatCurrency(expenses)}</p>
            </div>
            <div className="bg-background p-6 rounded-3xl border-2 border-primary shadow-md text-center">
              <p className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">Balance</p>
              <p className="text-2xl font-black truncate">{formatCurrency(balance)}</p>
            </div>
          </CardContent>
          <div className="px-8 pb-8 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t pt-6 bg-muted/10">
             <div className="flex flex-col"><span className="text-[9px] text-muted-foreground font-black uppercase">CASH</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.cashInHand)}</span></div>
             <div className="flex flex-col"><span className="text-[9px] text-muted-foreground font-black uppercase">BANK</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.cashAtBank)}</span></div>
             <div className="flex flex-col"><span className="text-[9px] text-muted-foreground font-black uppercase">ASSETS</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.assets)}</span></div>
             <div className="flex flex-col"><span className="text-[9px] text-muted-foreground font-black uppercase">OTHER</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.other)}</span></div>
          </div>
        </Card>

        <Card className="h-full rounded-[2.5rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-black italic uppercase tracking-widest flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              Daily Tracker
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
             <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md w-full" weekStartsOn={1} />
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-xl border-2 rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-8">
          <CardTitle className="font-black italic uppercase tracking-tighter">Detailed Ledger</CardTitle>
          <Badge variant="outline" className="font-mono px-4 py-1 rounded-full border-primary/20">{date ? format(date, 'MMM dd, yyyy') : '...'}</Badge>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader><TableRow className="bg-muted/10 border-none"><TableHead className="py-4 pl-8 uppercase text-[10px] font-black">Description</TableHead><TableHead className="uppercase text-[10px] font-black">Type</TableHead><TableHead className="text-right uppercase text-[10px] font-black">Native Value</TableHead><TableHead className="text-right pr-8 uppercase text-[10px] font-black">In {displayCurrency}</TableHead><TableHead className="w-12"></TableHead></TableRow></TableHeader>
                <TableBody>
                    {isLoading ? <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground h-48 italic">Synchronizing with cloud storage...</TableCell></TableRow> : dailyTransactions.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground h-48 italic">No entries logged for this period.</TableCell></TableRow> : dailyTransactions.map(t => (
                        <TableRow key={t.id} className="group border-muted/20">
                            <TableCell className="font-bold py-4 pl-8">
                                {t.description}
                                <p className="text-[9px] font-black uppercase text-muted-foreground/60">{t.category}</p>
                            </TableCell>
                            <TableCell>{t.type === 'income' ? <span className="text-green-600 text-[10px] font-black uppercase tracking-widest">Inflow</span> : <span className="text-red-500 text-[10px] font-black uppercase tracking-widest">Outflow</span>}</TableCell>
                            <TableCell className="text-right font-mono text-xs opacity-60 italic">{formatCurrency(t.amount, t.currency || 'TZS')}</TableCell>
                            <TableCell className="text-right font-mono font-black text-sm pr-8">{formatCurrency(convertValue(t.amount, t.currency || 'TZS', displayCurrency))}</TableCell>
                            <TableCell className="pr-4"><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteTransaction(t.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
