'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, Plus, Trash2, TrendingUp, TrendingDown, Coins } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BudgetSection({ convoId }: { convoId: string }) {
    const { firestore, user } = useFirebase();
    const [amount, setAmount] = useState('');
    const [desc, setDesc] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');

    const budgetQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const colRef = collection(firestore, 'chats', convoId, 'professional_data', 'budget', 'records');
        return query(colRef, orderBy('createdAt', 'desc'));
    }, [firestore, convoId]);

    const { data: records } = useCollection<any>(budgetQuery);

    const total = useMemo(() => {
        if (!records) return { income: 0, expense: 0, balance: 0 };
        const inc = records.filter((r: any) => r.type === 'income').reduce((s: number, r: any) => s + r.amount, 0);
        const exp = records.filter((r: any) => r.type === 'expense').reduce((s: number, r: any) => s + r.amount, 0);
        return { income: inc, expense: exp, balance: inc - exp };
    }, [records]);

    const handleAdd = async () => {
        if (!amount || !desc.trim() || !firestore) return;
        const budgetRef = collection(firestore, 'chats', convoId, 'professional_data', 'budget', 'records');
        await setDoc(doc(budgetRef), {
            amount: parseFloat(amount),
            description: desc,
            type,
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
            <header className="flex justify-between items-end">
                <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Finance Center</p>
                    <h3 className="text-4xl font-black italic tracking-tighter">TZS {total.balance.toLocaleString()}</h3>
                </div>
                <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><Coins className="h-5 w-5"/></div>
            </header>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
                    <p className="text-[9px] font-black uppercase text-green-600 mb-1">Generated</p>
                    <p className="text-lg font-black text-green-700">+{total.income.toLocaleString()}</p>
                </div>
                <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                    <p className="text-[9px] font-black uppercase text-red-600 mb-1">Expenses</p>
                    <p className="text-lg font-black text-red-700">-{total.expense.toLocaleString()}</p>
                </div>
            </div>

            <div className="space-y-4 bg-muted/30 p-4 rounded-[2rem] border-2 border-dashed">
                <div className="grid grid-cols-2 gap-2">
                    <Button variant={type === 'income' ? 'default' : 'ghost'} size="sm" className="rounded-lg h-9" onClick={() => setType('income')}><TrendingUp className="h-3 w-3 mr-2" /> Income</Button>
                    <Button variant={type === 'expense' ? 'destructive' : 'ghost'} size="sm" className="rounded-lg h-9" onClick={() => setType('expense')}><TrendingDown className="h-3 w-3 mr-2" /> Expense</Button>
                </div>
                <Input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Entry description..." className="h-11 rounded-xl" />
                <div className="flex gap-2">
                    <Input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="Amount..." className="h-11 rounded-xl font-bold" />
                    <Button size="icon" className="h-11 w-11 rounded-xl shrink-0" onClick={handleAdd}><Plus /></Button>
                </div>
            </div>

            <div className="rounded-2xl border overflow-hidden">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead className="text-[9px] font-black uppercase">Desc</TableHead>
                            <TableHead className="text-right text-[9px] font-black uppercase">Amount</TableHead>
                            <TableHead className="w-8"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {records?.map((r: any) => (
                            <TableRow key={r.id} className="text-xs">
                                <TableCell className="font-bold">{r.description}</TableCell>
                                <TableCell className={cn("text-right font-black", r.type === 'income' ? "text-green-600" : "text-red-600")}>
                                    {r.type === 'income' ? '+' : '-'}{r.amount.toLocaleString()}
                                </TableCell>
                                <TableCell>
                                    <button onClick={() => handleDelete(r.id)} className="opacity-20 hover:opacity-100 hover:text-red-500"><Trash2 className="h-3 w-3" /></button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!records || records.length === 0) && (
                            <TableRow><TableCell colSpan={3} className="text-center py-10 opacity-20 italic">No entries logged.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
