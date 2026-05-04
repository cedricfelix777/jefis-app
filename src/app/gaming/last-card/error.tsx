
'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ArrowLeft, RefreshCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LastCardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error('Last Card Error:', error);
  }, [error]);

  return (
    <div className="container max-w-2xl mx-auto py-24 px-4 flex flex-col items-center justify-center min-h-[60vh]">
      <Card className="w-full text-center border-2 border-primary/20 shadow-xl rounded-[2.5rem]">
        <CardHeader className="pt-10">
          <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">
            Last Card is temporarily unavailable
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-10 space-y-8">
          <p className="text-muted-foreground font-medium max-w-sm mx-auto">
            We're currently fixing an issue with the card engine. Please try again or head back to the Gaming Zone.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
                variant="outline" 
                className="rounded-full h-12 px-8 font-bold gap-2"
                onClick={() => router.push('/gaming')}
            >
              <ArrowLeft className="h-4 w-4" /> Back to Games
            </Button>
            <Button 
                className="rounded-full h-12 px-8 font-bold gap-2 bg-primary shadow-lg shadow-primary/20"
                onClick={() => reset()}
            >
              <RefreshCcw className="h-4 w-4" /> Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
