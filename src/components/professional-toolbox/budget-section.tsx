'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, Plus, Trash2, TrendingUp, TrendingDown, Coins, ArrowRightLeft } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const CURRENCIES = [
    { code: 'TZS', symbol: 'Sh', label: 'Tanzanian Shilling' },
    { code: 'USD', symbol: '$', label: 'US Dollar' },
    { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling' },
    { code: 'UGX', symbol: 'USh', label: 'Ugandan Shilling' },
    { code: 'EUR', symbol: '€', label: 'Euro' },
    { code: 'GBP', symbol: '£', label: 'British Pound' },
];

const RATES_IN_TZS: Record<string, number> = {
    TZS: 1,
    USD: 2650,
    KES: 20.5,
    UGX: 0.72,
    EUR: 2880,
    GBP: 3350,
};

export function BudgetSection({ convoId }: { convoId: string }) {
    const { firestore, user } = useFirebase();
    const [amount, setAmount] = useState('');
    const [desc, setDesc] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [entryCurrency, setEntryCurrency] = useState('TZS');
    const [displayCurrency, setDisplayCurrency] = useState('TZS');

    const budgetQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const colRef = collection(firestore, 'chats', convoId, 'professional_data', 'budget', 'records');
        return query(colRef, orderBy('createdAt', 'desc'));
    }, [firestore, convoId]);

    const { data: records } = useCollection<any>(budgetQuery);

    const convertValue = (val: number, from: string, to: string) => {
        const inTZS = val * (RATES_IN_TZS[from] || 1);
        return inTZS / (RATES_IN_TZS[to] || 1);
    };

    const formatCurrency = (val: number, code: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: code,
            minimumFractionDigits: code === 'TZS' || code === 'UGX' ? 0 : 2,
        }).format(val);
    };

    const stats = useMemo(() => {
        if (!records) return { income: 0, expense: 0, balance: 0 };
        const inc = records
            .filter((r: any) => r.type === 'income')
            .reduce((s: number, r: any) => s + convertValue(r.amount, r.currency || 'TZS', displayCurrency), 0);
        const exp = records
            .filter((r: any) => r.type === 'expense')
            .reduce((s: number, r: any) => s + convertValue(r.amount, r.currency || 'TZS', displayCurrency), 0);
        return { income: inc, expense: exp, balance: inc - exp };
    }, [records, displayCurrency]);

    const handleAdd = async () => {
        if (!amount || !desc.trim() || !firestore) return;
        const budgetRef = collection(firestore, 'chats', convoId, 'professional_data', 'budget', 'records');
        await setDoc(doc(budgetRef), {
            amount: parseFloat(amount),
            description: desc,
            type,
            currency: entryCurrency,
            creatorId: user?.uid,
            createdAt: serverTimestamp()
        });
        setAmount('');
        setDesc('');
    };

    const handleDelete = async (id: string) => {
        if (!firestore) return;
        const budgetRef = collection(firestore, 'chats', convoId, 'professional_data', 'budget', 'records');
        await deleteDoc(doc(budgetRef, id));
    };

    return (
        <div className="p-6 space-y-8">
            <header className="flex justify-between items-start">
                <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Finance Center</p>
                    <h3 className="text-4xl font-black italic tracking-tighter">
                        {formatCurrency(stats.balance, displayCurrency)}
                    </h3>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-inner mb-1">
                        <Coins className="h-5 w-5"/>
                    </div>
                    <Select value={displayCurrency} onValueChange={setDisplayCurrency}>
                        <SelectTrigger className="h-8 w-24 rounded-full text-[10px] font-black uppercase">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </header>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-2xl border border-green-100 shadow-sm">
                    <p className="text-[9px] font-black uppercase text-green-600 mb-1">Inflow</p>
                    <p className="text-lg font-black text-green-700 truncate">{formatCurrency(stats.income, displayCurrency)}</p>
                </div>
                <div className="bg-red-50 p-4 rounded-2xl border border-red-100 shadow-sm">
                    <p className="text-[9px] font-black uppercase text-red-600 mb-1">Outflow</p>
                    <p className="text-lg font-black text-red-700 truncate">{formatCurrency(stats.expense, displayCurrency)}</p>
                </div>
            </div>

            <div className="space-y-4 bg-muted/30 p-5 rounded-[2.5rem] border-2 border-dashed">
                <div className="flex gap-2 p-1 bg-background/50 rounded-xl">
                    <Button variant={type === 'income' ? 'default' : 'ghost'} size="sm" className="rounded-lg h-9 flex-1" onClick={() => setType('income')}><TrendingUp className="h-3 w-3 mr-2" /> Income</Button>
                    <Button variant={type === 'expense' ? 'destructive' : 'ghost'} size="sm" className="rounded-lg h-9 flex-1" onClick={() => setType('expense')}><TrendingDown className="h-3 w-3 mr-2" /> Expense</Button>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                    <Input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Objective..." className="h-11 rounded-xl col-span-2 border-none bg-background shadow-inner" />
                    <Select value={entryCurrency} onValueChange={setEntryCurrency}>
                        <SelectTrigger className="h-11 rounded-xl border-none bg-background shadow-inner font-bold">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex gap-2">
                    <Input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="0.00" className="h-12 rounded-xl font-black text-lg border-none bg-background shadow-inner" />
                    <Button size="icon" className="h-12 w-12 rounded-xl shrink-0 shadow-lg" onClick={handleAdd} disabled={!amount || !desc.trim()}><Plus /></Button>
                </div>
            </div>

            <div className="rounded-[2rem] border-2 border-muted overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow className="border-none">
                            <TableHead className="text-[9px] font-black uppercase py-4">Transaction</TableHead>
                            <TableHead className="text-right text-[9px] font-black uppercase">Converted</TableHead>
                            <TableHead className="w-8"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {records?.map((r: any) => (
                            <TableRow key={r.id} className="text-xs group border-muted/30">
                                <TableCell className="py-4">
                                    <p className="font-bold truncate max-w-[120px]">{r.description}</p>
                                    <p className="text-[9px] font-black opacity-40 uppercase">{formatCurrency(r.amount, r.currency || 'TZS')}</p>
                                </TableCell>
                                <TableCell className={cn("text-right font-black", r.type === 'income' ? "text-green-600" : "text-red-600")}>
                                    {r.type === 'income' ? '+' : '-'}{formatCurrency(convertValue(r.amount, r.currency || 'TZS', displayCurrency), displayCurrency)}
                                </TableCell>
                                <TableCell>
                                    <button onClick={() => handleDelete(r.id)} className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity"><Trash2 className="h-4 w-4" /></button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!records || records.length === 0) && (
                            <TableRow><TableCell colSpan={3} className="text-center py-20 opacity-20 italic font-medium">No entries logged in this project.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
