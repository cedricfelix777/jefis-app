"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, TrendingUp, PieChart as PieIcon } from 'lucide-react';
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

/**
 * @fileOverview Isolated Analytics Component for Budgeting.
 * Separated to allow dynamic code splitting of the Recharts library.
 */

interface BudgetAnalyticsProps {
    data: any;
    currency: string;
    colors: string[];
}

export function BudgetAnalytics({ data, currency, colors }: BudgetAnalyticsProps) {
    if (!data) return null;

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <TrendCard title="Daily Inflow vs Outflow" data={data.dailyTrends || []} currency={currency} />
                <TrendCard title="Monthly Ecosystem Growth" data={data.monthlyTrends || []} currency={currency} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ProportionCard title="Income Proportions" data={data.incomePie || []} currency={currency} colors={colors} variant="income" />
                <ProportionCard title="Expenditure Breakdown" data={data.expensePie || []} currency={currency} colors={colors} variant="expense" />
            </div>
        </div>
    );
}

function TrendCard({ title, data, currency }: any) {
  return (
    <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
      <CardHeader className="bg-primary/5 p-6 border-b">
        <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
          <Activity className="h-4 w-4" /> {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="h-[300px] w-full overflow-x-auto pb-4 custom-scrollbar">
          <div className="min-w-[600px] h-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <Tooltip content={<CustomTooltip currency={currency} />} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line type="monotone" dataKey="income" name="Inflow" stroke="#10b981" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="expense" name="Outflow" stroke="#ef4444" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProportionCard({ title, data, currency, colors, variant }: any) {
  const bgColor = variant === 'income' ? 'bg-green-50' : 'bg-red-50';
  const textColor = variant === 'income' ? 'text-green-700' : 'text-red-700';

  return (
    <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
      <CardHeader className={cn(bgColor, "p-6 border-b")}>
        <CardTitle className={cn(textColor, "text-sm font-black uppercase tracking-widest flex items-center gap-2")}>
          <TrendingUp className="h-4 w-4" /> {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="h-64 w-64 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {data.map((_: any, index: number) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />)}
              </Pie>
              <Tooltip content={<CustomPieTooltip currency={currency} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-3 w-full">
          {data.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between text-xs font-bold border-b border-dashed pb-2">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                <span className="truncate max-w-[120px]">{entry.name}</span>
              </div>
              <div className="text-right">
                <span className={cn(variant === 'income' ? 'text-green-600' : 'text-red-600', "mr-2")}>{entry.percentage}%</span>
                <span className="opacity-40">{new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(entry.value)}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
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