'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, BarChart3, Wallet, Loader2, Coins, Activity, ArrowRight, TrendingUp, TrendingDown, PieChart as PieIcon, LineChart as LineIcon, ShieldCheck, Globe, Calendar as CalendarDays } from 'lucide-react';
import { useState, useMemo, useEffect, useTransition } from 'react';
import { format, startOfDay } from 'date-fns';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useSearchParams, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CURRENCIES, RATES_IN_TZS } from '@/lib/filterConfig';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { createResilientLoader } from '@/lib/safe-dynamic';

const CHART_COLORS = ['#d9480f', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#f43f5e', '#06b6d4', '#64748b'];

const BudgetAnalytics = dynamic(
    createResilientLoader(() => import('@/components/lifestyle/budget-analytics').then(mod => mod.BudgetAnalytics)), 
    {
        ssr: false,
        loading: () => <div className="h-64 flex flex-col items-center justify-center opacity-10 gap-4 bg-muted/20 rounded-[2.5rem] animate-pulse">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest italic">Waking Analytical Engine</p>
        </div>
    }
);

type Transaction = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  currency: string;
  category: string;
  type: 'income' | 'expense';
  subdivision?: 'cashInHand' | 'cashAtBank' | 'assets' | 'other';
  date: any;
};

export default function BudgetingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [displayCurrency, setDisplayCurrency] = useState('TZS');
  const [mounted, setMounted] = useState(false);
  const { user, firestore } = useFirebase() || {};

  useEffect(() => {
    setMounted(true);
    const initialDateStr = searchParams.get('date');
    if (initialDateStr) {
        setDate(new Date(`${initialDateStr}T00:00:00`));
    } else {
        setDate(new Date());
    }
  }, [searchParams]);

  // Standardized Lifestyle Path
  const transactionsCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'lifestyle', 'budgeting', 'entries');
  }, [firestore, user]);
  
  const { data: rawTransactions, isLoading: isSyncing } = useCollection<Transaction>(transactionsCollectionRef);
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

  const dailyTransactions = useMemo(() => {
    if (!date) return [];
    const selectedDateStr = format(date, 'yyyy-MM-dd');
    return transactions.filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
        return format(tDate, 'yyyy-MM-dd') === selectedDateStr;
    });
  }, [transactions, date]);

  const dailyStats = useMemo(() => {
    const inc = dailyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    const exp = dailyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    return { income: inc, expenses: exp, balance: inc - exp };
  }, [dailyTransactions, displayCurrency]);

  const subdivisions = useMemo(() => {
    const calculateSubValue = (sub: string) => transactions
        .filter(t => t.subdivision === sub || (sub === 'other' && !t.subdivision))
        .reduce((sum, t) => {
            const val = convertValue(t.amount, t.currency || 'TZS', displayCurrency);
            return t.type === 'income' ? sum + val : sum - val;
        }, 0);

    return {
        cashInHand: calculateSubValue('cashInHand'),
        cashAtBank: calculateSubValue('cashAtBank'),
        assets: calculateSubValue('assets'),
        other: calculateSubValue('other'),
    };
  }, [transactions, displayCurrency]);

  const globalStats = useMemo(() => {
    const totalInc = transactions.filter(t => t.type === 'income').reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    const totalExp = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    return { income: totalInc, expenses: totalExp, balance: totalInc - totalExp };
  }, [transactions, displayCurrency]);

  const analyticsData = useMemo(() => {
    if (!transactions.length) return null;

    const dayMap = new Map();
    const monthMap = new Map();
    const incCatMap = new Map();
    const expCatMap = new Map();

    transactions.forEach(t => {
      const val = convertValue(t.amount, t.currency || 'TZS', displayCurrency);
      const d = t.date?.toDate ? t.date.toDate() : new Date(t.date);
      const dayKey = format(d, 'MMM dd');
      const monthKey = format(d, 'MMM yyyy');
      const ts = startOfDay(d).getTime();

      if (!dayMap.has(ts)) dayMap.set(ts, { ts, name: dayKey, income: 0, expense: 0 });
      const dayObj = dayMap.get(ts);
      if (t.type === 'income') dayObj.income += val;
      else dayObj.expense += val;

      if (!monthMap.has(monthKey)) monthMap.set(monthKey, { name: monthKey, income: 0, expense: 0 });
      const monthObj = monthMap.get(monthKey);
      if (t.type === 'income') monthObj.income += val;
      else monthObj.expense += val;

      if (t.type === 'income') {
        incCatMap.set(t.category, (incCatMap.get(t.category) || 0) + val);
      } else {
        expCatMap.set(t.category, (expCatMap.get(t.category) || 0) + val);
      }
    });

    const dailyTrends = Array.from(dayMap.values()).sort((a, b) => a.ts - b.ts);
    const monthlyTrends = Array.from(monthMap.values());
    
    const totalIncome = Array.from(incCatMap.values()).reduce((a, b) => a + b, 0);
    const totalExpense = Array.from(expCatMap.values()).reduce((a, b) => a + b, 0);

    const incomePie = Array.from(incCatMap.entries()).map(([name, value]) => ({ 
      name, 
      value,
      percentage: totalIncome > 0 ? ((value / totalIncome) * 100).toFixed(1) : 0
    }));

    const expensePie = Array.from(expCatMap.entries()).map(([name, value]) => ({ 
      name, 
      value,
      percentage: totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(1) : 0
    }));

    return { dailyTrends, monthlyTrends, incomePie, expensePie };
  }, [transactions, displayCurrency]);

  const deleteTransaction = (id: string) => {
    if (!transactionsCollectionRef) return;
    const docRef = doc(transactionsCollectionRef, id);
    deleteDocumentNonBlocking(docRef);
    toast({ title: 'Removed', description: 'Entry deleted from history.' });
  };

  const handleCurrencyChange = (val: string) => {
    startTransition(() => {
        setDisplayCurrency(val);
    });
  };

  if (!mounted) return null;

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4 pb-24 space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3 italic uppercase tracking-tighter">
              <Wallet className="h-10 w-10" />
              Budgeting Hub
            </h1>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground font-bold uppercase tracking-widest">
              <Badge variant="outline" className={cn("transition-colors", isSyncing || isPending ? "text-amber-500 border-amber-200" : "text-green-600 border-green-200")}>
                {isSyncing || isPending ? "Syncing Archives..." : "Sync Active"}
              </Badge>
              <span>Multi-Currency High Precision</span>
            </div>
          </div>
          <div className="h-10 border-l mx-2 hidden md:block" />
          <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Global Currency</p>
              <Select value={displayCurrency} onValueChange={handleCurrencyChange} disabled={isPending}>
                  <SelectTrigger className="h-9 w-32 rounded-full border-primary/20 bg-background shadow-sm">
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
        <Button size="lg" className="shadow-2xl rounded-full px-10 h-14 font-black uppercase italic tracking-widest transition-transform active:scale-95" asChild>
            <Link href="/lifestyle/budgeting/new">
                <PlusCircle className="mr-2 h-6 w-6" />
                Add Entry
            </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-primary/5 border-primary/20 overflow-hidden relative rounded-[2.5rem] shadow-xl">
          <div className="absolute top-0 right-0 p-4 opacity-5"><BarChart3 className="h-48 w-48" /></div>
          <CardHeader className="p-10 pb-4">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3 text-primary">
                  <Coins className="h-6 w-6" />
                  Daily Ecosystem
                </CardTitle>
                <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">Focus: {date ? format(date, 'PPPP') : '...'}</CardDescription>
              </div>
              <div className="bg-background px-4 py-2 rounded-2xl border shadow-sm flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Audit Verified</span>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="grid sm:grid-cols-3 gap-6 p-10">
            <MetricCard label="Daily Inflow" val={dailyStats.income} currency={displayCurrency} color="text-green-600" />
            <MetricCard label="Daily Outflow" val={dailyStats.expenses} currency={displayCurrency} color="text-red-500" />
            <div className="bg-background p-8 rounded-[2.5rem] border-4 border-primary shadow-2xl text-center ring-8 ring-primary/5 group hover:scale-[1.02] transition-transform">
              <p className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">Daily Result</p>
              <p className="text-3xl font-black truncate text-primary italic tracking-tighter">{formatCurrency(dailyStats.balance)}</p>
            </div>
          </CardContent>
          
          <div className="px-10 border-t pt-8 pb-10 space-y-6">
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Status Position (Running Totals)</h3>
                </div>
                <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Adjusted Automatically</Badge>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <StatusMetric label="CASH" val={subdivisions.cashInHand} currency={displayCurrency} />
                <StatusMetric label="BANK" val={subdivisions.cashAtBank} currency={displayCurrency} />
                <StatusMetric label="ASSETS" val={subdivisions.assets} currency={displayCurrency} />
                <StatusMetric label="OTHER" val={subdivisions.other} currency={displayCurrency} />
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-[2.5rem] shadow-xl border-none overflow-hidden">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="text-sm font-black italic uppercase tracking-widest flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" />
                Timeline Select
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md w-full" weekStartsOn={1} />
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] bg-indigo-950 text-white p-8 border-none shadow-2xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Globe className="h-24 w-24" /></div>
            <div className="relative z-10 space-y-6">
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Global Standing</p>
                  <h3 className="text-2xl font-black italic uppercase tracking-tighter">Verified Net</h3>
                  <p className="text-4xl font-black text-primary italic tracking-tighter mt-1">{formatCurrency(globalStats.balance)}</p>
               </div>
               <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-white/40">Total In</p>
                    <p className="text-sm font-black text-green-400 truncate">{formatCurrency(globalStats.income)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-white/40">Total Out</p>
                    <p className="text-sm font-black text-red-400 truncate">{formatCurrency(globalStats.expenses)}</p>
                  </div>
               </div>
            </div>
          </Card>
        </div>
      </div>

      {transactions.length > 0 && (
        <section className="space-y-6">
            <div className="flex items-center gap-3 px-2">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <PieIcon className="h-6 w-6" />
                </div>
                <div>
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary leading-none">Financial Strategy Analytics</h2>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Real-time Visualization & Historical Sync</p>
                </div>
            </div>

            <BudgetAnalytics data={analyticsData} currency={displayCurrency} colors={CHART_COLORS} />
        </section>
      )}

      <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-card">
        <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-10">
          <CardTitle className="font-black italic uppercase tracking-tighter text-2xl">Financial Ledger</CardTitle>
          <Badge variant="outline" className="font-black px-6 py-1.5 rounded-full border-primary/20 text-primary uppercase italic tracking-tighter bg-background shadow-sm">{date ? format(date, 'MMM dd, yyyy') : '...'}</Badge>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader><TableRow className="bg-muted/10 border-none"><TableHead className="py-6 pl-10 uppercase text-[10px] font-black tracking-widest">Description</TableHead><TableHead className="uppercase text-[10px] font-black tracking-widest">Category/Status</TableHead><TableHead className="text-right uppercase text-[10px] font-black tracking-widest">Native Value</TableHead><TableHead className="text-right pr-10 uppercase text-[10px] font-black tracking-widest">Position Adjustment</TableHead><TableHead className="w-12"></TableHead></TableRow></TableHeader>
                <TableBody>
                    {(isSyncing || isPending) && transactions.length === 0 ? (
                        <TableRow><TableCell colSpan={5} className="py-20 text-center"><SkeletonLoader count={3} variant="list" /></TableCell></TableRow>
                    ) : dailyTransactions.length === 0 ? (
                        <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground h-64 flex flex-col items-center justify-center gap-4">
                            <Wallet className="h-10 w-10 opacity-10" />
                            <p className="italic font-bold opacity-30 text-sm tracking-widest uppercase text-center">Archive silent for this coordinate.<br/>Select another date or add an entry.</p>
                        </TableCell></TableRow>
                    ) : dailyTransactions.map(t => (
                        <TableRow key={t.id} className="group border-muted/20 hover:bg-muted/5 transition-colors">
                            <TableCell className="font-bold py-6 pl-10 text-lg">
                                {t.description}
                                <div className="flex items-center gap-2 mt-1">
                                    {t.type === 'income' ? <Badge className="bg-green-600 text-white rounded-full text-[8px] font-black h-4">Verified Inflow</Badge> : <Badge className="bg-red-500 text-white rounded-full text-[8px] font-black h-4">Verified Outflow</Badge>}
                                    <span className="text-[10px] font-black uppercase text-muted-foreground opacity-40 italic">Ref: {t.id.substring(0, 8)}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] font-black uppercase tracking-widest bg-muted/40 px-3 py-1 rounded-full border w-fit">{t.category}</span>
                                    <span className="text-[8px] font-bold uppercase text-primary/60 px-3 italic">{t.subdivision?.replace('cashInHand', 'Cash').replace('cashAtBank', 'Bank')}</span>
                                </div>
                            </TableCell>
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

      <style jsx global>{`
          .custom-scrollbar::-webkit-scrollbar { height: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.05); border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #d9480f; border-radius: 10px; }
      `}</style>
    </div>
  );
}

function MetricCard({ label, val, currency, color }: any) {
  return (
    <div className="bg-background/60 backdrop-blur-md p-8 rounded-[2rem] border shadow-inner text-center">
      <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">{label}</p>
      <p className={cn("text-3xl font-black truncate", color)}>{new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0 }).format(val)}</p>
    </div>
  );
}

function StatusMetric({ label, val, currency }: any) {
  return (
    <div className="flex flex-col p-4 bg-background rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
      <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{label}</span>
      <span className={cn("text-lg font-black truncate mt-1", val >= 0 ? "text-blue-600" : "text-red-500")}>
        {new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0 }).format(val)}
      </span>
    </div>
  );
}
