'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, BarChart3, Wallet, Loader2, Coins, Activity, ArrowRight, TrendingUp, TrendingDown, PieChart as PieIcon, LineChart as LineIcon } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfDay, isSameDay, startOfISOWeek, endOfISOWeek } from 'date-fns';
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
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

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

const CHART_COLORS = ['#d9480f', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#f43f5e', '#06b6d4', '#64748b'];

export default function BudgetingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(undefined);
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

  const dailyTransactions = useMemo(() => {
    if (!date) return [];
    const selectedDateStr = format(date, 'yyyy-MM-dd');
    return transactions.filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
        return format(tDate, 'yyyy-MM-dd') === selectedDateStr;
    });
  }, [transactions, date, mounted]);

  const { income, expenses, balance, subdivisions } = useMemo(() => {
    const inc = dailyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    const exp = dailyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + convertValue(t.amount, t.currency || 'TZS', displayCurrency), 0);
    
    const calculateSubValue = (sub: string) => dailyTransactions
        .filter(t => t.subdivision === sub || (sub === 'other' && !t.subdivision))
        .reduce((sum, t) => {
            const val = convertValue(t.amount, t.currency || 'TZS', displayCurrency);
            return t.type === 'income' ? sum + val : sum - val;
        }, 0);

    const subs = {
        cashInHand: calculateSubValue('cashInHand'),
        cashAtBank: calculateSubValue('cashAtBank'),
        assets: calculateSubValue('assets'),
        other: calculateSubValue('other'),
    };
    return { income: inc, expenses: exp, balance: inc - exp, subdivisions: subs };
  }, [dailyTransactions, displayCurrency, mounted]);

  // Analytics Processing
  const analyticsData = useMemo(() => {
    if (!transactions.length) return null;

    // 1. Group by Day
    const dayMap = new Map();
    // 2. Group by Month
    const monthMap = new Map();
    // 3. Categories
    const incCatMap = new Map();
    const expCatMap = new Map();

    transactions.forEach(t => {
      const val = convertValue(t.amount, t.currency || 'TZS', displayCurrency);
      const d = t.date?.toDate ? t.date.toDate() : new Date(t.date);
      const dayKey = format(d, 'MMM dd');
      const monthKey = format(d, 'MMM yyyy');
      const ts = startOfDay(d).getTime();

      // Day Trends
      if (!dayMap.has(ts)) dayMap.set(ts, { ts, name: dayKey, income: 0, expense: 0 });
      const dayObj = dayMap.get(ts);
      if (t.type === 'income') dayObj.income += val;
      else dayObj.expense += val;

      // Month Trends
      if (!monthMap.has(monthKey)) monthMap.set(monthKey, { name: monthKey, income: 0, expense: 0 });
      const monthObj = monthMap.get(monthKey);
      if (t.type === 'income') monthObj.income += val;
      else monthObj.expense += val;

      // Pie Categories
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
    toast({ title: 'Removed', description: 'Entry deleted successfully.' });
  };

  if (!mounted) return null;

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4 pb-24 space-y-10 animate-in fade-in duration-700">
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
            <Button size="lg" className="shadow-xl rounded-full px-8 font-black uppercase italic tracking-widest" asChild>
                <Link href="/lifestyle/budgeting/new">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    New Entry
                </Link>
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-primary/5 border-primary/20 overflow-hidden relative rounded-[2.5rem] shadow-xl">
          <div className="absolute top-0 right-0 p-4 opacity-5"><BarChart3 className="h-48 w-48" /></div>
          <CardHeader className="p-10 pb-4">
            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3 text-primary">
              <Coins className="h-6 w-6" />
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
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Daily Reduction Adjustment</h3>
            </div>
            <div className="pb-10 grid grid-cols-2 lg:grid-cols-4 gap-6 bg-muted/5 backdrop-blur-sm">
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">CASH</span><span className={cn("text-sm font-bold truncate", subdivisions.cashInHand >= 0 ? "text-blue-600" : "text-red-500")}>{formatCurrency(subdivisions.cashInHand)}</span></div>
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">BANK</span><span className={cn("text-sm font-bold truncate", subdivisions.cashAtBank >= 0 ? "text-blue-600" : "text-red-500")}>{formatCurrency(subdivisions.cashAtBank)}</span></div>
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">ASSETS</span><span className={cn("text-sm font-bold truncate", subdivisions.assets >= 0 ? "text-blue-600" : "text-red-500")}>{formatCurrency(subdivisions.assets)}</span></div>
                <div className="flex flex-col"><span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">OTHER</span><span className={cn("text-sm font-bold truncate", subdivisions.other >= 0 ? "text-blue-600" : "text-red-500")}>{formatCurrency(subdivisions.other)}</span></div>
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

      <section className="space-y-6">
          <div className="flex items-center gap-3 px-2">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <PieIcon className="h-6 w-6" />
              </div>
              <div>
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary leading-none">Financial Analytics</h2>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Manual Visualization & Strategic Sync</p>
              </div>
          </div>

          <Tabs defaultValue="trends" className="w-full">
              <TabsList className="flex h-14 bg-muted/50 p-1 rounded-[1.5rem] border-none shadow-inner mb-8 max-w-md">
                  <TabsTrigger value="trends" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                      <LineIcon className="h-3.5 w-3.5" /> Trends
                  </TabsTrigger>
                  <TabsTrigger value="proportions" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                      <PieIcon className="h-3.5 w-3.5" /> Proportions
                  </TabsTrigger>
              </TabsList>

              <TabsContent value="trends" className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                          <CardHeader className="bg-primary/5 p-6 border-b">
                              <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                  <Activity className="h-4 w-4" /> Daily Inflow vs Outflow
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-6">
                              <div className="h-[300px] w-full overflow-x-auto pb-4 custom-scrollbar">
                                  <div className="min-w-[600px] h-full">
                                      <ResponsiveContainer width="100%" height="100%">
                                          <LineChart data={analyticsData?.dailyTrends || []}>
                                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} dy={10} />
                                              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                              <Tooltip content={<CustomTooltip currency={displayCurrency} />} />
                                              <Legend verticalAlign="top" height={36} iconType="circle" />
                                              <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                                              <Line type="monotone" dataKey="expense" name="Expenditure" stroke="#ef4444" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                                          </LineChart>
                                      </ResponsiveContainer>
                                  </div>
                              </div>
                          </CardContent>
                      </Card>

                      <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                          <CardHeader className="bg-primary/5 p-6 border-b">
                              <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                  <BarChart3 className="h-4 w-4" /> Monthly Growth View
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-6">
                              <div className="h-[300px] w-full">
                                  <ResponsiveContainer width="100%" height="100%">
                                      <LineChart data={analyticsData?.monthlyTrends || []}>
                                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} dy={10} />
                                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                          <Tooltip content={<CustomTooltip currency={displayCurrency} />} />
                                          <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={4} />
                                          <Line type="monotone" dataKey="expense" name="Expenditure" stroke="#ef4444" strokeWidth={4} />
                                      </LineChart>
                                  </ResponsiveContainer>
                              </div>
                          </CardContent>
                      </Card>
                  </div>
              </TabsContent>

              <TabsContent value="proportions" className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                          <CardHeader className="bg-green-50 p-6 border-b">
                              <CardTitle className="text-sm font-black uppercase tracking-widest text-green-700 flex items-center gap-2">
                                  <TrendingUp className="h-4 w-4" /> Income Proportion Breakdown
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8">
                              <div className="h-64 w-64 shrink-0">
                                  <ResponsiveContainer width="100%" height="100%">
                                      <PieChart>
                                          <Pie
                                              data={analyticsData?.incomePie || []}
                                              innerRadius={60}
                                              outerRadius={80}
                                              paddingAngle={5}
                                              dataKey="value"
                                          >
                                              {analyticsData?.incomePie.map((entry: any, index: number) => (
                                                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                              ))}
                                          </Pie>
                                          <Tooltip content={<CustomPieTooltip currency={displayCurrency} />} />
                                      </PieChart>
                                  </ResponsiveContainer>
                              </div>
                              <div className="flex-1 space-y-3 w-full">
                                  {analyticsData?.incomePie.map((entry: any, index: number) => (
                                      <div key={index} className="flex items-center justify-between text-xs font-bold border-b border-dashed pb-2">
                                          <div className="flex items-center gap-2">
                                              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                                              <span className="truncate max-w-[120px]">{entry.name}</span>
                                          </div>
                                          <div className="text-right">
                                              <span className="text-green-600 mr-2">{entry.percentage}%</span>
                                              <span className="opacity-40">{formatCurrency(entry.value)}</span>
                                          </div>
                                      </div>
                                  ))}
                                  {(!analyticsData?.incomePie.length) && <p className="text-center py-10 opacity-20 italic">No income proportions recorded.</p>}
                              </div>
                          </CardContent>
                      </Card>

                      <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                          <CardHeader className="bg-red-50 p-6 border-b">
                              <CardTitle className="text-sm font-black uppercase tracking-widest text-red-700 flex items-center gap-2">
                                  <TrendingDown className="h-4 w-4" /> Expenditure Proportions
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8">
                              <div className="h-64 w-64 shrink-0">
                                  <ResponsiveContainer width="100%" height="100%">
                                      <PieChart>
                                          <Pie
                                              data={analyticsData?.expensePie || []}
                                              innerRadius={60}
                                              outerRadius={80}
                                              paddingAngle={5}
                                              dataKey="value"
                                          >
                                              {analyticsData?.expensePie.map((entry: any, index: number) => (
                                                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                              ))}
                                          </Pie>
                                          <Tooltip content={<CustomPieTooltip currency={displayCurrency} />} />
                                      </PieChart>
                                  </ResponsiveContainer>
                              </div>
                              <div className="flex-1 space-y-3 w-full">
                                  {analyticsData?.expensePie.map((entry: any, index: number) => (
                                      <div key={index} className="flex items-center justify-between text-xs font-bold border-b border-dashed pb-2">
                                          <div className="flex items-center gap-2">
                                              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                                              <span className="truncate max-w-[120px]">{entry.name}</span>
                                          </div>
                                          <div className="text-right">
                                              <span className="text-red-600 mr-2">{entry.percentage}%</span>
                                              <span className="opacity-40">{formatCurrency(entry.value)}</span>
                                          </div>
                                      </div>
                                  ))}
                                  {(!analyticsData?.expensePie.length) && <p className="text-center py-10 opacity-20 italic">No expenditure proportions recorded.</p>}
                              </div>
                          </CardContent>
                      </Card>
                  </div>
              </TabsContent>
          </Tabs>
      </section>

      <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-card">
        <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-10">
          <CardTitle className="font-black italic uppercase tracking-tighter text-2xl">Financial Ledger</CardTitle>
          <Badge variant="outline" className="font-black px-6 py-1.5 rounded-full border-primary/20 text-primary uppercase italic tracking-tighter bg-background shadow-sm">{date ? format(date, 'MMM dd, yyyy') : '...'}</Badge>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader><TableRow className="bg-muted/10 border-none"><TableHead className="py-6 pl-10 uppercase text-[10px] font-black tracking-widest">Description</TableHead><TableHead className="uppercase text-[10px] font-black tracking-widest">Category/Kind</TableHead><TableHead className="text-right uppercase text-[10px] font-black tracking-widest">Native Value</TableHead><TableHead className="text-right pr-10 uppercase text-[10px] font-black tracking-widest">In {displayCurrency}</TableHead><TableHead className="w-12"></TableHead></TableRow></TableHeader>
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
          .custom-scrollbar::-webkit-scrollbar {
              height: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
              background: rgba(0,0,0,0.05);
              border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
              background: #d9480f;
              border-radius: 10px;
          }
      `}</style>
    </div>
  );
}

function CustomTooltip({ active, payload, label, currency }: any) {
    if (active && payload && payload.length) {
        return (
            <div className="bg-background/95 backdrop-blur-md border rounded-xl p-3 shadow-2xl">
                <p className="text-[10px] font-black uppercase opacity-60 mb-2 border-b pb-1">{label}</p>
                {payload.map((p: any, i: number) => (
                    <div key={i} className="flex items-center justify-between gap-4 py-0.5">
                        <div className="flex items-center gap-1.5">
                            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: p.stroke }} />
                            <span className="text-[10px] font-bold uppercase">{p.name}</span>
                        </div>
                        <span className="font-mono text-[10px] font-black" style={{ color: p.stroke }}>
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0 }).format(p.value)}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
}

function CustomPieTooltip({ active, payload, currency }: any) {
    if (active && payload && payload.length) {
        const p = payload[0];
        return (
            <div className="bg-background/95 backdrop-blur-md border rounded-xl p-3 shadow-2xl">
                <p className="text-[10px] font-black uppercase opacity-60 mb-1">{p.name}</p>
                <div className="flex items-center gap-3">
                    <span className="font-black text-sm">{new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0 }).format(p.value)}</span>
                    <Badge className="h-5 px-2 text-[8px] bg-primary">{p.payload.percentage}%</Badge>
                </div>
            </div>
        );
    }
    return null;
}
