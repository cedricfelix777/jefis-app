
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MinusCircle, DollarSign, Trash2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';

const transactionSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  type: z.enum(['income', 'expense']),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

type Transaction = TransactionFormValues & {
  id: string;
  date: Date;
};

export default function BudgetingPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
    }
  });

  const dailyTransactions = useMemo(() => {
    return transactions.filter(t => date && format(t.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'));
  }, [transactions, date]);

  const { income, expenses, balance } = useMemo(() => {
    const income = dailyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = dailyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expenses;
    return { income, expenses, balance };
  }, [dailyTransactions]);

  function onSubmit(data: TransactionFormValues) {
    if (!date) return;
    const newTransaction: Transaction = {
      ...data,
      id: crypto.randomUUID(),
      date: date,
    };
    setTransactions(prev => [...prev, newTransaction]);
    form.reset();
    setIsDialogOpen(false);
  }

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };
  
  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-24">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary">
          Daily Budget
        </h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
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
              <div className="space-y-2">
                <Label>Amount (TZS)</Label>
                <Input {...form.register('amount')} type="number" placeholder="50000" />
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
                <CardContent className="p-2">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="rounded-md"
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
                        <span className="text-muted-foreground">Income</span>
                        <span className="font-bold text-green-500">TZS {income.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Expenses</span>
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
                            <TableHead className="text-right border">Amount</TableHead>
                             <TableHead className="w-12 border"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {dailyTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground h-48 border">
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
