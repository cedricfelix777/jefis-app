'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SearchX, ArrowLeft, Home } from 'lucide-react';
import Link from 'next/link';

export default function PhoneNotFound() {
  return (
    <div className="container max-w-2xl mx-auto py-24 px-4 flex flex-col items-center justify-center min-h-[60vh]">
      <Card className="w-full text-center border-none shadow-2xl rounded-[3rem] bg-gradient-to-br from-background to-muted/30">
        <CardHeader className="pt-12">
          <div className="h-24 w-24 bg-muted rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <SearchX className="h-12 w-12 text-muted-foreground opacity-40" />
          </div>
          <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">
            Item Not Found
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-12 space-y-10">
          <p className="text-lg text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">
            The listing you are looking for doesn't exist or has been removed from the Simu Ze2 marketplace.
          </p>
          <div className="flex flex-col gap-4 max-w-xs mx-auto">
            <Button className="rounded-2xl h-14 text-lg font-black italic tracking-tighter uppercase bg-primary shadow-xl shadow-primary/20" asChild>
                <Link href="/"><Home className="mr-2 h-5 w-5" /> Marketplace</Link>
            </Button>
            <Button variant="ghost" className="font-bold text-muted-foreground hover:text-primary transition-colors" asChild>
                <Link href="/socialize">Check Social Feed</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
