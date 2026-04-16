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
import { PlusCircle, MinusCircle, Trash2, TrendingUp, PieChart as PieChartIcon, BarChart3, CloudUpload, CheckCircle2, CalendarDays, Wallet } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, eachDayOfInterval, isSameDay, subDays } from 'date-fns';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, Timestamp, doc } from 'firebase/firestore';
import { useSearchParams } from 'next/navigation';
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
  Legend,
  AreaChart,
  Area
} from 'recharts';

const transactionSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  amount: z.coerce.number(),
  category: z.string().min(1, 'Category is required'),
  type: z.enum(['income', 'expense']),
  subdivision: z.enum(['cashInHand', 'cashAtBank', 'assets', 'other']).optional(),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

type Transaction = TransactionFormValues & {
  id: string;
  date: Timestamp;
};

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ec4899', '#eab308'];

export default function BudgetingPage() {
  const searchParams = useSearchParams();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { user, firestore } = useFirebase();

  useEffect(() => {
    const initialDateStr = searchParams.get('date');
    const initialDate = initialDateStr ? new Date(`${initialDateStr}T00:00:00`) : new Date();
    setDate(initialDate);
  }, [searchParams]);

  const transactionsCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'transactions');
  }, [firestore, user]);
  
  const { data: transactions = [], isLoading } = useCollection<Transaction>(transactionsCollectionRef);

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
      quantity: 1,
    }
  });
  
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  const unitPrice = useWatch({ control: form.control, name: 'unitPrice' });
  const transactionType = useWatch({ control: form.control, name: 'type' });
  const { setValue } = form;

  useEffect(() => {
    const total = (quantity || 0) * (unitPrice || 0);
    setValue('amount', total, { shouldValidate: true });
  }, [quantity, unitPrice, setValue]);

  // Period Calculations
  const now = new Date();
  const weekRange = { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
  const monthRange = { start: startOfMonth(now), end: endOfMonth(now) };
  const yearRange = { start: startOfYear(now), end: endOfYear(now) };

  const getPeriodStats = (start: Date, end: Date) => {
    const periodTransactions = transactions.filter(t => {
      const tDate = t.date.toDate();
      return tDate >= start && tDate <= end;
    });

    const income = periodTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = periodTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    
    // Trend Data (Grouped by Day)
    const days = eachDayOfInterval({ start, end });
    const trendData = days.map(d => {
      const dayT = periodTransactions.filter(t => isSameDay(t.date.toDate(), d));
      return {
        name: format(d, 'MMM dd'),
        income: dayT.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: dayT.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      };
    });

    // Category Data
    const categoryMap: Record<string, number> = {};
    periodTransactions.filter(t => t.type === 'expense').forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });
    const categoryData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    return { income, expenses, trendData, categoryData };
  };

  const weekStats = useMemo(() => getPeriodStats(weekRange.start, weekRange.end), [transactions]);
  const monthStats = useMemo(() => getPeriodStats(monthRange.start, monthRange.end), [transactions]);
  const yearStats = useMemo(() => getPeriodStats(yearRange.start, yearRange.end), [transactions]);

  // Summary logic for selected day
  const dailyTransactions = useMemo(() => {
    if (!date || !transactions) return [];
    const selectedDateStr = format(date, 'yyyy-MM-dd');
    return transactions.filter(t => t.date && format(t.date.toDate(), 'yyyy-MM-dd') === selectedDateStr);
  }, [transactions, date]);

  const { income, expenses, balance, subdivisions } = useMemo(() => {
    const incomeT = dailyTransactions.filter(t => t.type === 'income');
    const inc = incomeT.reduce((sum, t) => sum + t.amount, 0);
    const exp = dailyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const subs = {
        cashInHand: incomeT.filter(t => t.subdivision === 'cashInHand').reduce((sum, t) => sum + t.amount, 0),
        cashAtBank: incomeT.filter(t => t.subdivision === 'cashAtBank').reduce((sum, t) => sum + t.amount, 0),
        assets: incomeT.filter(t => t.subdivision === 'assets').reduce((sum, t) => sum + t.amount, 0),
        other: incomeT.filter(t => t.subdivision === 'other' || !t.subdivision).reduce((sum, t) => sum + t.amount, 0),
    };
    return { income: inc, expenses: exp, balance: inc - exp, subdivisions: subs };
  }, [dailyTransactions]);

  // History Tracker (Last 7 Days Summary)
  const last7DaysSummary = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(new Date(), i);
      const dayT = transactions.filter(t => isSameDay(t.date.toDate(), d));
      return {
        date: d,
        income: dayT.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: dayT.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [transactions]);

  function onSubmit(data: TransactionFormValues) {
    if (!date || !transactionsCollectionRef) return;
    const newTransaction = {
      ...data,
      date: Timestamp.fromDate(date),
      userId: user?.uid,
    };
    addDocumentNonBlocking(transactionsCollectionRef, newTransaction);
    form.reset({ type: 'expense', quantity: 1, description: '', category: '', unitPrice: undefined });
    setIsDialogOpen(false);
  }

  const deleteTransaction = (id: string) => {
    if (!transactionsCollectionRef) return;
    const docRef = doc(transactionsCollectionRef, id);
    deleteDocumentNonBlocking(docRef);
  };

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4 pb-24 space-y-10">
      
      {/* Header & Backup Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
            <Wallet className="h-10 w-10" />
            Budget Manager
          </h1>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground font-medium">
            <CheckCircle2 className="h-3 w-3 text-green-500" />
            <span>Cloud Sync Active</span>
            <span className="mx-1">•</span>
            <span className="text-blue-500 cursor-pointer hover:underline">Google Drive Backup Settings</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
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
                <DialogDescription>
                  Log an income or expense for {date ? format(date, 'PPP') : 'today'}.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Controller
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                          <SelectItem value="expense">Expense (-)</SelectItem>
                          <SelectItem value="income">Income (+)</SelectItem>
                          </SelectContent>
                      </Select>
                      )}
                  />
                </div>
                {transactionType === 'income' && (
                  <div className="space-y-2">
                      <Label>Subdivision</Label>
                      <Controller
                          control={form.control}
                          name="subdivision"
                          render={({ field }) => (
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <SelectTrigger><SelectValue placeholder="Select destination"/></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="cashInHand">Cash in Hand</SelectItem>
                                  <SelectItem value="cashAtBank">Cash at Bank</SelectItem>
                                  <SelectItem value="assets">Assets</SelectItem>
                                  <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                          </Select>
                          )}
                      />
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input {...form.register('description')} placeholder="e.g., Office Rent" />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input {...form.register('category')} placeholder="e.g., Business" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label>Qty</Label>
                      <Input {...form.register('quantity')} type="number" />
                  </div>
                  <div className="space-y-2">
                      <Label>Price (TZS)</Label>
                      <Input {...form.register('unitPrice')} type="number" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full">Save Transaction</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 1. Summary Section (Top) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-primary/5 border-primary/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5"><TrendingUp className="h-32 w-32" /></div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Summary Overview
            </CardTitle>
            <CardDescription>{date ? format(date, 'PPP') : 'Select a date below'}</CardDescription>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-3 gap-6">
            <div className="bg-background/60 p-4 rounded-xl border border-primary/10 shadow-sm">
              <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Daily Generation</p>
              <p className="text-2xl font-black text-green-600">TZS {income.toLocaleString()}</p>
            </div>
            <div className="bg-background/60 p-4 rounded-xl border border-primary/10 shadow-sm">
              <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Daily Spending</p>
              <p className="text-2xl font-black text-red-500">TZS {expenses.toLocaleString()}</p>
            </div>
            <div className="bg-background p-4 rounded-xl border-2 border-primary shadow-md">
              <p className="text-[10px] font-bold uppercase text-primary mb-1">Net Balance</p>
              <p className="text-2xl font-black">TZS {balance.toLocaleString()}</p>
            </div>
          </CardContent>
          <div className="px-6 pb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
             <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground font-bold">CASH</span>
                <span className="text-sm font-bold text-blue-600">TZS {subdivisions.cashInHand.toLocaleString()}</span>
             </div>
             <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground font-bold">BANK</span>
                <span className="text-sm font-bold text-blue-600">TZS {subdivisions.cashAtBank.toLocaleString()}</span>
             </div>
             <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground font-bold">ASSETS</span>
                <span className="text-sm font-bold text-blue-600">TZS {subdivisions.assets.toLocaleString()}</span>
             </div>
             <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground font-bold">OTHER</span>
                <span className="text-sm font-bold text-blue-600">TZS {subdivisions.other.toLocaleString()}</span>
             </div>
          </div>
        </Card>

        <Card className="h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              Daily Tracker (Recent)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="h-8 text-[10px] uppercase">Day</TableHead>
                  <TableHead className="h-8 text-[10px] uppercase">Gen (+)</TableHead>
                  <TableHead className="h-8 text-[10px] uppercase">Spent (-)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {last7DaysSummary.map((s, idx) => (
                  <TableRow key={idx} className={cn("cursor-pointer", isSameDay(s.date, date!) && "bg-primary/5")} onClick={() => setDate(s.date)}>
                    <TableCell className="py-2 text-[11px] font-bold">{format(s.date, 'EEE, dd')}</TableCell>
                    <TableCell className="py-2 text-[11px] text-green-600">+{s.income.toLocaleString()}</TableCell>
                    <TableCell className="py-2 text-[11px] text-red-500">-{s.expense.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* 2. Illustration Bar (Middle) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Performance Illustrations
          </h2>
        </div>

        <Tabs defaultValue="month" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 rounded-xl h-12">
            <TabsTrigger value="week" className="rounded-lg">This Week</TabsTrigger>
            <TabsTrigger value="month" className="rounded-lg">This Month</TabsTrigger>
            <TabsTrigger value="year" className="rounded-lg">This Year</TabsTrigger>
          </TabsList>

          {['week', 'month', 'year'].map((period) => (
            <TabsContent key={period} value={period} className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Trend Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Cashflow Trend</CardTitle>
                    <CardDescription>Income vs Expenditure overtime</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={period === 'week' ? weekStats.trendData : period === 'month' ? monthStats.trendData : yearStats.trendData}>
                        <defs>
                          <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.2} />
                        <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                        <YAxis fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                          formatter={(v: number) => [`TZS ${v.toLocaleString()}`, '']}
                        />
                        <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorInc)" />
                        <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Categorical Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Expenditure by Category</CardTitle>
                    <CardDescription>Where your resources go</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[300px] flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={period === 'week' ? weekStats.categoryData : period === 'month' ? monthStats.categoryData : yearStats.categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {(period === 'week' ? weekStats.categoryData : period === 'month' ? monthStats.categoryData : yearStats.categoryData).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v: number) => `TZS ${v.toLocaleString()}`} />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      {/* 3. Transactions & Calendar (Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-xl border-2">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="flex items-center justify-between">
                <span>Transaction Log</span>
                <Badge variant="outline" className="font-mono">{date ? format(date, 'MMM dd, yyyy') : '...'}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/10">
                            <TableHead>Description</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                             <TableHead className="w-12"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && (
                             <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground h-48">
                                    Loading transactions...
                                </TableCell>
                            </TableRow>
                        )}
                        {!isLoading && user && dailyTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground h-48">
                                    No data for this day. Click "New Entry" to start.
                                </TableCell>
                            </TableRow>
                        ) : (
                            dailyTransactions.map(t => (
                                <TableRow key={t.id} className="group">
                                    <TableCell className="font-medium">{t.description}</TableCell>
                                    <TableCell><span className="text-[10px] bg-muted px-2 py-1 rounded-full font-bold uppercase">{t.category}</span></TableCell>
                                    <TableCell>
                                      {t.type === 'income' ? 
                                        <span className="flex items-center text-green-600 text-xs font-bold"><TrendingUp className="mr-1 h-3 w-3"/>IN</span> : 
                                        <span className="flex items-center text-red-500 text-xs font-bold"><MinusCircle className="mr-1 h-3 w-3"/>OUT</span>}
                                    </TableCell>
                                    <TableCell className="text-right font-mono font-bold">TZS {t.amount.toLocaleString()}</TableCell>
                                    <TableCell>
                                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteTransaction(t.id)}>
                                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                      </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Filter by Date</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border bg-card w-full"
                  weekStartsOn={1}
              />
            </CardContent>
          </Card>
          
          <Card className="bg-indigo-600 text-white border-none overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10"><CloudUpload className="h-20 w-20" /></div>
            <CardHeader>
              <CardTitle className="text-sm">Manual Backup</CardTitle>
              <CardDescription className="text-indigo-100">Export your data to Google Drive or Local Storage.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" className="w-full bg-white text-indigo-600 hover:bg-indigo-50 font-bold">
                Run Backup Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
