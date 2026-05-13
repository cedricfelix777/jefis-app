
'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CURRENCIES, RATES_IN_TZS } from '@/lib/filterConfig';
import { Coins } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function CurrencyConverterWidget() {
  const [amount, setAmount] = useState<string>('100000');
  const [from, setFrom] = useState('TZS');

  const convert = (val: number, fromCode: string, toCode: string) => {
    const inTZS = val * (RATES_IN_TZS[fromCode] || 1);
    return inTZS / (RATES_IN_TZS[toCode] || 1);
  };

  return (
    <Card className="border-primary/20 bg-primary/5 rounded-[2rem]">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-2">
          <Coins className="h-5 w-5 text-primary" />
          Quick Converter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1 space-y-1">
            <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Amount</Label>
            <Input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              className="h-10 rounded-xl"
            />
          </div>
          <div className="w-28 space-y-1">
            <Label className="text-[10px] font-black uppercase opacity-60 ml-1">From</Label>
            <Select value={from} onValueChange={setFrom}>
              <SelectTrigger className="h-10 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map(c => (
                  <SelectItem key={c.code} value={c.code}>
                    <div className="flex items-center gap-2">
                      <span>{c.flag}</span>
                      <span>{c.code}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {CURRENCIES.filter(c => c.code !== from && ['USD', 'EUR', 'GBP', 'KES', 'UGX', 'ZAR'].includes(c.code)).map(c => (
            <div key={c.code} className="bg-background/60 p-2.5 rounded-xl border border-primary/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px]">{c.flag}</span>
                <span className="text-[10px] font-black text-muted-foreground">{c.code}</span>
              </div>
              <span className="text-xs font-bold">{convert(parseFloat(amount) || 0, from, c.code).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
          ))}
        </div>
        <p className="text-[8px] text-center font-bold text-muted-foreground opacity-50 uppercase tracking-widest">Fixed Jefis Estimates</p>
      </CardContent>
    </Card>
  );
}
