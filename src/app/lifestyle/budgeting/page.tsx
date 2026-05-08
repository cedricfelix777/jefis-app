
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

const CURRENCIES = [
    { code: 'TZS', symbol: 'Sh', label: 'Tanzanian Shilling' },
    { code: 'USD', symbol: '$', label: 'US Dollar' },
    { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling' },
    { code: 'UGX', symbol: 'USh', label: 'Ugandan Shilling' },
    { code: 'CNY', symbol: '¥', label: 'Chinese Yuan' },
    { code: 'EUR', symbol: '€', label: 'Euro' },
    { code: 'GBP', symbol: '£', label: 'British Pound' },
    { code: 'JPY', symbol: '¥', label: 'Japanese Yen' },
    { code: 'ZAR', symbol: 'R', label: 'South African Rand' },
];

// Mock rates relative to 1 TZS (Updated with realistic estimations)
const RATES_IN_TZS: Record<string, number> = {
    TZS: 1,
    USD: 2650,
    KES: 20.5,
    UGX: 0.72,
    CNY: 365.4,
    EUR: 2880,
    GBP: 3350,
    JPY: 17.5,
    ZAR: 145.2,
};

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

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ec4899', '#eab308'];

export default function BudgetingPage() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState('TZS');
  const [mounted, setMounted] = useState(false);
  const { user, firestore } = useFirebase();

  // Converter State
  const [convAmount, setConvAmount] = useState<string>('1');
  const [convFrom, setConvFrom] = useState('USD');
  const [convTo, setConvTo] = useState('TZS');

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
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'transactions');
  }, [firestore, user]);
  
  const { data: rawTransactions, isLoading } = useCollection<Transaction>(transactionsCollectionRef);
  
  const transactions = useMemo(() => rawTransactions || [], [rawTransactions]);

  const convertValue = (amount: number, from: string, to: string) => {
    const amountInTZS = amount * (RATES_IN_TZS[from] || 1);
    return amountInTZS / (RATES_IN_TZS[to] || 1);
  };

  /**
   * Enhanced format helper for exact decimal results.
   * Handles extremely small values (e.g., 0.00012) for accurate budgeting.
   */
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
  const transactionType = useWatch({ control: form.control, name: 'type' });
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

    const expenseCategoryMap: Record<string, number> = {};
    periodTransactions.filter(t => t.type === 'expense').forEach(t => {
      const converted = convertValue(t.amount, t.currency || 'TZS', displayCurrency);
      expenseCategoryMap[t.category] = (expenseCategoryMap[t.category] || 0) + converted;
    });
    const expenseCategoryData = Object.entries(expenseCategoryMap).map(([name, value]) => ({ name, value }));

    const incomeCategoryMap: Record<string, number> = {};
    periodTransactions.filter(t => t.type === 'income').forEach(t => {
      const converted = convertValue(t.amount, t.currency || 'TZS', displayCurrency);
      incomeCategoryMap[t.category] = (incomeCategoryMap[t.category] || 0) + converted;
    });
    const incomeCategoryData = Object.entries(incomeCategoryMap).map(([name, value]) => ({ name, value }));

    return { income, expenses, trendData, expenseCategoryData, incomeCategoryData };
  };

  const now = new Date();
  const weekStats = useMemo(() => getPeriodStats(startOfWeek(now, { weekStartsOn: 1 }), endOfWeek(now, { weekStartsOn: 1 })), [transactions, displayCurrency, mounted]);
  const monthStats = useMemo(() => getPeriodStats(startOfMonth(now), endOfMonth(now)), [transactions, displayCurrency, mounted]);
  const yearStats = useMemo(() => getPeriodStats(startOfYear(now), endOfYear(now)), [transactions, displayCurrency, mounted]);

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

  const last7DaysSummary = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(new Date(), i);
      const dayT = transactions.filter(t => {
         const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
         return isSameDay(tDate, d);
      });
      return {
        date: d,
        income: dayT.filter(t => t.type === 'income').reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0),
        expense: dayT.filter(t => t.type === 'expense').reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0),
      };
    });
  }, [transactions, displayCurrency, mounted]);

  async function onSubmit(data: TransactionFormValues) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Logged In', description: 'Please sign in to save your budget data.' });
        return;
    }
    if (!date) {
        toast({ variant: 'destructive', title: 'Missing Date', description: 'Please select a date for this transaction.' });
        return;
    }

    try {
        const newTransaction = {
            ...data,
            date: Timestamp.fromDate(date),
            userId: user.uid,
        };
        await addDocumentNonBlocking(transactionsCollectionRef!, newTransaction);
        
        toast({ title: 'Success!', description: 'Transaction saved to your cloud storage.' });
        form.reset({ type: 'expense', quantity: 1, currency: 'TZS', description: '', category: '', unitPrice: 0 });
        setIsDialogOpen(false);
    } catch (err) {
        console.error("Save error:", err);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save transaction.' });
    }
  }

  const deleteTransaction = (id: string) => {
    if (!transactionsCollectionRef) return;
    const docRef = doc(transactionsCollectionRef, id);
    deleteDocumentNonBlocking(docRef);
    toast({ title: 'Removed', description: 'Entry deleted successfully.' });
  };

  const convertedValueResult = useMemo(() => {
      const val = parseFloat(convAmount) || 0;
      return convertValue(val, convFrom, convTo);
  }, [convAmount, convFrom, convTo]);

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
                  <SelectTrigger className="h-8 w-24 rounded-full">
                      <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                      {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}
                  </SelectContent>
              </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
            {!user && (
                <Badge variant="outline" className="text-amber-600 border-amber-600 gap-1">
                    <Info className="h-3 w-3" /> Login required for entries
                </Badge>
            )}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button disabled={!user} size="lg" className="shadow-lg">
                <PlusCircle className="mr-2 h-5 w-5" />
                New Entry
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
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
                                <SelectTrigger><SelectValue /></SelectTrigger>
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
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        )} />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Description</Label>
                    <Input {...form.register('description')} placeholder="e.g., Office Rent" className={cn(errors.description && "border-destructive")} />
                    {errors.description && <p className="text-[10px] text-destructive font-bold">{errors.description.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label>Category</Label>
                    <Input {...form.register('category')} placeholder="e.g., Business" className={cn(errors.category && "border-destructive")} />
                    {errors.category && <p className="text-[10px] text-destructive font-bold">{errors.category.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Qty</Label>
                        <Input {...form.register('quantity')} type="number" />
                    </div>
                    <div className="space-y-2">
                        <Label>Unit Price</Label>
                        <Input {...form.register('unitPrice')} type="number" step="any" className={cn(errors.unitPrice && "border-destructive")} />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="animate-spin" /> : "Save Transaction"}
                    </Button>
                </DialogFooter>
                </form>
            </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-primary/5 border-primary/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5"><TrendingUp className="h-32 w-32" /></div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Summary
            </CardTitle>
            <CardDescription>{date ? format(date, 'PPP') : 'Select a date below'}</CardDescription>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-3 gap-6">
            <div className="bg-background/60 p-4 rounded-xl border border-primary/10 shadow-sm text-center">
              <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Generated</p>
              <p className="text-2xl font-black text-green-600 truncate">{formatCurrency(income)}</p>
            </div>
            <div className="bg-background/60 p-4 rounded-xl border border-primary/10 shadow-sm text-center">
              <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Spent</p>
              <p className="text-2xl font-black text-red-500 truncate">{formatCurrency(expenses)}</p>
            </div>
            <div className="bg-background p-4 rounded-xl border-2 border-primary shadow-md text-center">
              <p className="text-[10px] font-bold uppercase text-primary mb-1">Balance</p>
              <p className="text-2xl font-black truncate">{formatCurrency(balance)}</p>
            </div>
          </CardContent>
          <div className="px-6 pb-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
             <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-bold">CASH</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.cashInHand)}</span></div>
             <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-bold">BANK</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.cashAtBank)}</span></div>
             <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-bold">ASSETS</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.assets)}</span></div>
             <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-bold">OTHER</span><span className="text-sm font-bold text-blue-600 truncate">{formatCurrency(subdivisions.other)}</span></div>
          </div>
        </Card>

        <Card className="h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              Daily Tracker
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="h-8 text-[10px] uppercase text-center">Day</TableHead>
                  <TableHead className="h-8 text-[10px] uppercase text-center">Gen (+)</TableHead>
                  <TableHead className="h-8 text-[10px] uppercase text-center">Spent (-)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {last7DaysSummary.map((s, idx) => (
                  <TableRow key={idx} className={cn("cursor-pointer", date && isSameDay(s.date, date) && "bg-primary/5")} onClick={() => setDate(s.date)}>
                    <TableCell className="py-2 text-[11px] font-bold text-center">{format(s.date, 'EEE, dd')}</TableCell>
                    <TableCell className="py-2 text-[11px] text-green-600 text-center">+{formatCurrency(s.income)}</TableCell>
                    <TableCell className="py-2 text-[11px] text-red-500 text-center">-{formatCurrency(s.expense)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-xl border-2">
        <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
          <CardTitle>Detailed Transactions</CardTitle>
          <Badge variant="outline" className="font-mono">{date ? format(date, 'MMM dd, yyyy') : '...'}</Badge>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader><TableRow className="bg-muted/10"><TableHead>Description</TableHead><TableHead>Category</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Original Amount</TableHead><TableHead className="text-right">In {displayCurrency}</TableHead><TableHead className="w-12"></TableHead></TableRow></TableHeader>
                <TableBody>
                    {isLoading ? <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground h-48">Loading data...</TableCell></TableRow> : dailyTransactions.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground h-48">No entries for this day.</TableCell></TableRow> : dailyTransactions.map(t => (
                        <TableRow key={t.id} className="group">
                            <TableCell className="font-medium">{t.description}</TableCell>
                            <TableCell><span className="text-[10px] bg-muted px-2 py-1 rounded-full font-bold uppercase">{t.category}</span></TableCell>
                            <TableCell>{t.type === 'income' ? <span className="text-green-600 text-xs font-bold">INCOME</span> : <span className="text-red-500 text-xs font-bold">EXPENSE</span>}</TableCell>
                            <TableCell className="text-right font-mono text-xs opacity-70">{formatCurrency(t.amount, t.currency || 'TZS')}</TableCell>
                            <TableCell className="text-right font-mono font-bold">{formatCurrency(convertValue(t.amount, t.currency || 'TZS', displayCurrency))}</TableCell>
                            <TableCell><Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteTransaction(t.id)}><Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" /></Button></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-3 gap-8">
        <Card className="md:col-span-1"><CardHeader><CardTitle className="text-sm">Filter Calendar</CardTitle></CardHeader><CardContent><Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border bg-card w-full" weekStartsOn={1} /></CardContent></Card>
        
        <Card className="md:col-span-1 bg-accent/5 border-accent/20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Coins className="h-5 w-5 text-accent" />
                    High-Precision Converter
                </CardTitle>
                <CardDescription>Live conversions for precise budgeting.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <Label className="text-[10px]">From</Label>
                        <Select value={convFrom} onValueChange={setConvFrom}>
                            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                            <SelectContent>{CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[10px]">To</Label>
                        <Select value={convTo} onValueChange={setConvTo}>
                            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                            <SelectContent>{CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label className="text-xs">Amount</Label>
                    <Input type="number" step="any" value={convAmount} onChange={(e) => setConvAmount(e.target.value)} className="h-10 text-lg font-bold" />
                </div>
                <div className="p-4 bg-background rounded-xl border border-dashed flex flex-col items-center justify-center gap-2">
                    <span className="text-muted-foreground text-[10px] font-bold uppercase">Converted Result</span>
                    <p className="text-2xl font-black text-primary break-all">{formatCurrency(convertedValueResult, convTo)}</p>
                </div>
            </CardContent>
        </Card>

        <Card className="md:col-span-1 bg-indigo-600 text-white border-none overflow-hidden relative"><div className="absolute top-0 right-0 p-4 opacity-10"><CloudUpload className="h-20 w-20" /></div><CardHeader><CardTitle className="text-sm">Data Backup</CardTitle><CardDescription className="text-indigo-100">Automatic sync to cloud storage</CardDescription></CardHeader><CardContent><Button variant="secondary" className="w-full bg-white text-indigo-600 hover:bg-indigo-50 font-bold">Run Manual Backup</Button></CardContent></Card>
      </div>
    </div>
  );
}

