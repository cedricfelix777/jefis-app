'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCcw, Gamepad2, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Specialized Error Boundary for the Gaming Zone.
 * Prevents game-state crashes from breaking the main ecosystem navigation.
 */
export default function GamingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    // Log to console for development audit
    console.error('Gaming Zone Exception:', error);
  }, [error]);

  return (
    <div className="container max-w-2xl mx-auto py-24 px-4 flex flex-col items-center justify-center min-h-[70vh]">
      <Card className="w-full text-center border-4 border-primary/20 shadow-2xl rounded-[3rem] bg-slate-950 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 rotate-12">
            <AlertTriangle className="h-48 w-48" />
        </div>
        
        <CardHeader className="pt-12 relative z-10">
          <div className="h-24 w-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner border border-primary/20">
            <Gamepad2 className="h-12 w-12 text-primary animate-pulse" />
          </div>
          <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">
            Neural Link Fragmented
          </CardTitle>
        </CardHeader>
        
        <CardContent className="pb-12 space-y-10 relative z-10">
          <div className="space-y-2">
            <p className="text-lg text-white/60 font-medium max-w-sm mx-auto leading-relaxed italic">
              "The game session encountered a state mismatch. Ecosystem integrity has been maintained."
            </p>
            <p className="text-[10px] font-mono text-primary uppercase tracking-[0.3em] opacity-40">
              Error Hash: {error.digest || 'Internal Node Failure'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
                variant="outline" 
                className="flex-1 rounded-2xl h-14 font-black uppercase tracking-tighter gap-2 border-white/20 text-white hover:bg-white/10"
                onClick={() => router.push('/gaming')}
            >
              <ArrowLeft className="h-5 w-5" /> Gaming Hub
            </Button>
            <Button 
                className="flex-1 rounded-2xl h-14 font-black uppercase tracking-tighter gap-2 bg-primary shadow-xl shadow-primary/20"
                onClick={() => reset()}
            >
              <RefreshCcw className="h-5 w-5" /> Re-Sync Game
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
