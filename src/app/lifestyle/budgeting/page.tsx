'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle } from 'lucide-react';

export default function BudgetingPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary">
          Budgetting
        </h1>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Transaction
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-8">
        <Card>
            <CardHeader>
                <CardTitle>Income</CardTitle>
                <CardDescription>This Month</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold text-green-500">TZS 0</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Expenses</CardTitle>
                <CardDescription>This Month</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold text-red-500">TZS 0</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Balance</CardTitle>
                <CardDescription>This Month</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">TZS 0</p>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            This feature is under construction. Your transactions will appear here soon.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground py-12">
                            No transactions yet.
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
