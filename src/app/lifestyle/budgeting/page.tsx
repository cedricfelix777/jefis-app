
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MinusCircle, Trash2 } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, where, Timestamp, doc } from 'firebase/firestore';
import { useSearchParams } from 'next/navigation';

const transactionSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  amount: z.coerce.number().positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  type: z.enum(['income', 'expense']),
  subdivision: z.enum(['cashInHand', 'cashAtBank', 'assets', 'other']).optional(),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

type Transaction = TransactionFormValues & {
  id: string;
  date: Timestamp; // Changed from Date to Timestamp
};

export default function BudgetingPage() {
  const searchParams = useSearchParams();
  const initialDateStr = searchParams.get('date');
  const initialDate = initialDateStr ? new Date(`${initialDateStr}T00:00:00`) : new Date();

  const [date, setDate] = useState<Date | undefined>(initialDate);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { user, firestore } = useFirebase();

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

  useEffect(() => {
    const total = (quantity || 0) * (unitPrice || 0);
    form.setValue('amount', total, { shouldValidate: true });
  }, [quantity, unitPrice, form]);


  const dailyTransactions = useMemo(() => {
    if (!date || !transactions) return [];
    const selectedDateStr = format(date, 'yyyy-MM-dd');
    return transactions.filter(t => t.date && format(t.date.toDate(), 'yyyy-MM-dd') === selectedDateStr);
  }, [transactions, date]);

  const { income, expenses, balance, subdivisions } = useMemo(() => {
    const incomeTransactions = dailyTransactions.filter(t => t.type === 'income');
    const income = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
    const expensesTotal = dailyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expensesTotal;
    
    const subdivisions = {
        cashInHand: incomeTransactions.filter(t => t.subdivision === 'cashInHand').reduce((sum, t) => sum + t.amount, 0),
        cashAtBank: incomeTransactions.filter(t => t.subdivision === 'cashAtBank').reduce((sum, t) => sum + t.amount, 0),
        assets: incomeTransactions.filter(t => t.subdivision === 'assets').reduce((sum, t) => sum + t.amount, 0),
        other: incomeTransactions.filter(t => t.subdivision === 'other' || !t.subdivision).reduce((sum, t) => sum + t.amount, 0),
    };

    return { income, expenses: expensesTotal, balance, subdivisions };
  }, [dailyTransactions]);

  function onSubmit(data: TransactionFormValues) {
    if (!date || !transactionsCollectionRef) return;
    const newTransaction = {
      ...data,
      date: Timestamp.fromDate(date),
      userId: user?.uid,
    };
    addDocumentNonBlocking(transactionsCollectionRef, newTransaction);
    form.reset({
        type: 'expense',
        quantity: 1,
        description: '',
        category: '',
        unitPrice: undefined,
    });
    setIsDialogOpen(false);
  }

  const deleteTransaction = (id: string) => {
    if (!transactionsCollectionRef) return;
    const docRef = doc(transactionsCollectionRef, id);
    deleteDocumentNonBlocking(docRef);
  };
  
  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-24">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary">
          Daily Budget
        </h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={!user}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Transaction</DialogTitle>
              <DialogDescription>
                Log an income or expense for {date ? format(date, 'PPP') : 'the selected date'}.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Controller
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                        <SelectItem value="expense">Expense</SelectItem>
                        <SelectItem value="income">Income</SelectItem>
                        </SelectContent>
                    </Select>
                    )}
                />
              </div>
               {transactionType === 'income' && (
                <div className="space-y-2">
                    <Label>Income Subdivision</Label>
                    <Controller
                        control={form.control}
                        name="subdivision"
                        render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger><SelectValue placeholder="Select a subdivision"/></SelectTrigger>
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
                <Input {...form.register('description')} placeholder="e.g., Groceries" />
                {form.formState.errors.description && <p className="text-destructive text-sm">{form.formState.errors.description.message}</p>}
              </div>
               <div className="space-y-2">
                <Label>Category</Label>
                <Input {...form.register('category')} placeholder="e.g., Food" />
                 {form.formState.errors.category && <p className="text-destructive text-sm">{form.formState.errors.category.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input {...form.register('quantity')} type="number" placeholder="1" />
                    {form.formState.errors.quantity && <p className="text-destructive text-sm">{form.formState.errors.quantity.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label>Unit Price (TZS)</Label>
                    <Input {...form.register('unitPrice')} type="number" placeholder="50000" />
                    {form.formState.errors.unitPrice && <p className="text-destructive text-sm">{form.formState.errors.unitPrice.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Total Amount (TZS)</Label>
                <Input {...form.register('amount')} type="number" placeholder="50000" readOnly className="bg-muted"/>
                {form.formState.errors.amount && <p className="text-destructive text-sm">{form.formState.errors.amount.message}</p>}
              </div>
              <DialogFooter>
                <Button type="submit">Save Transaction</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-1 space-y-8">
            <Card>
                <CardContent className="p-0">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="rounded-md"
                        weekStartsOn={1}
                    />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Daily Summary</CardTitle>
                    <CardDescription>{date ? format(date, 'PPP') : 'No date selected'}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="font-bold text-lg text-green-500">Total Income</span>
                        <span className="font-bold text-green-500">TZS {income.toLocaleString()}</span>
                    </div>
                    <div className="pl-4 space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Cash in Hand</span>
                            <span>TZS {subdivisions.cashInHand.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Cash at Bank</span>
                            <span>TZS {subdivisions.cashAtBank.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Assets</span>
                            <span>TZS {subdivisions.assets.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Other</span>
                            <span>TZS {subdivisions.other.toLocaleString()}</span>
                        </div>
                    </div>
                    <div className="flex justify-between items-center border-t pt-4">
                        <span className="text-muted-foreground">Total Expenses</span>
                        <span className="font-bold text-red-500">TZS {expenses.toLocaleString()}</span>
                    </div>
                     <div className="flex justify-between items-center border-t pt-4">
                        <span className="text-lg font-bold">Balance</span>
                        <span className="text-lg font-bold">TZS {balance.toLocaleString()}</span>
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* Right Column */}
        <div className="md:col-span-2">
           <Card>
            <CardHeader>
              <CardTitle>Transactions for {date ? format(date, 'PPP') : '...'}</CardTitle>
            </CardHeader>
            <CardContent>
                <Table className="border">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="border">Description</TableHead>
                            <TableHead className="border">Category</TableHead>
                            <TableHead className="border">Type</TableHead>
                            <TableHead className="text-right border">Qty</TableHead>
                            <TableHead className="text-right border">Unit Price</TableHead>
                            <TableHead className="text-right border">Amount</TableHead>
                             <TableHead className="w-12 border"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && (
                             <TableRow>
                                <TableCell colSpan={7} className="text-center text-muted-foreground h-48 border">
                                    Loading transactions...
                                </TableCell>
                            </TableRow>
                        )}
                        {!isLoading && !user && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center text-muted-foreground h-48 border">
                                    Please log in to manage your budget.
                                </TableCell>
                            </TableRow>
                        )}
                         {!isLoading && user && dailyTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center text-muted-foreground h-48 border">
                                    No transactions for this day.
                                </TableCell>
                            </TableRow>
                        ) : (
                            dailyTransactions.map(t => (
                                <TableRow key={t.id}>
                                    <TableCell className="font-medium border">{t.description}</TableCell>
                                    <TableCell className="border"><span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">{t.category}</span></TableCell>
                                    <TableCell className="border">
                                      {t.type === 'income' ? 
                                        <span className="flex items-center text-green-500"><PlusCircle className="mr-2 h-4 w-4"/>Income</span> : 
                                        <span className="flex items-center text-red-500"><MinusCircle className="mr-2 h-4 w-4"/>Expense</span>}
                                    </TableCell>
                                    <TableCell className="text-right font-mono border">{t.quantity.toLocaleString()}</TableCell>
                                    <TableCell className="text-right font-mono border">{t.unitPrice.toLocaleString()}</TableCell>
                                    <TableCell className="text-right font-mono border">TZS {t.amount.toLocaleString()}</TableCell>
                                    <TableCell className="border">
                                      <Button variant="ghost" size="icon" onClick={() => deleteTransaction(t.id)}>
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
      </div>
    </div>
  );
}
