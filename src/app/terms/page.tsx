'use client';

import React from 'react';
import { TermsOfService } from '@/components/legal/TermsOfService';
import { SafetyDisclaimer } from '@/components/legal/SafetyDisclaimer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, ShieldAlert, Zap, ShieldCheck } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * @fileOverview Branded Terms and Conditions Page.
 * Utilizes modular legal nodes to ensure consistency across the ecosystem.
 */
export default function TermsPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-700">
      <header className="text-center space-y-4">
        <div className="h-16 w-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center text-primary mx-auto shadow-inner">
            <FileText className="h-8 w-8" />
        </div>
        <div>
            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Protocol Central</h1>
            <p className="text-muted-foreground font-medium italic">Ecosystem Guidelines & Safety Disclosures</p>
        </div>
      </header>

      <Tabs defaultValue="terms" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-10 max-w-md mx-auto">
            <TabsTrigger value="terms" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">
                <FileText className="h-3.5 w-3.5" /> Terms
            </TabsTrigger>
            <TabsTrigger value="disclaimer" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">
                <ShieldAlert className="h-3.5 w-3.5" /> Safety
            </TabsTrigger>
        </TabsList>

        <TabsContent value="terms" className="m-0 focus-visible:ring-0">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-primary/5 p-10 border-b">
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Terms of Service</CardTitle>
                </CardHeader>
                <CardContent className="p-10">
                    <TermsOfService />
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="disclaimer" className="m-0 focus-visible:ring-0">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-[#A32D2D]/5 p-10 border-b border-[#A32D2D]/10">
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter text-[#A32D2D]">Safety Disclaimer</CardTitle>
                </CardHeader>
                <CardContent className="p-10">
                    <SafetyDisclaimer />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>

      <footer className="pt-12 border-t border-dashed text-center space-y-6">
          <div className="flex items-center justify-center gap-2 opacity-20">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Jefis Compliance Standard v1.2</span>
          </div>
          <p className="text-[10px] text-muted-foreground max-w-sm mx-auto font-medium italic">
            "These protocols are designed to maintain a high-fidelity, safe, and respectful digital community for all members."
          </p>
      </footer>
    </div>
  );
}
