'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Global 404 Fallback page for the Jefis Ecosystem.
 * Catches undefined routes and guides users back to the hub.
 */

export default function GlobalNotFound() {
  const router = useRouter();

  return (
    <div className="container max-w-2xl mx-auto py-24 px-4 flex flex-col items-center justify-center min-h-[70vh]">
      <div className="relative mb-12">
        <div className="h-32 w-32 bg-primary/10 rounded-[3rem] flex items-center justify-center shadow-inner animate-pulse">
            <Compass className="h-16 w-16 text-primary opacity-40 rotate-12" />
        </div>
        <div className="absolute -top-2 -right-2 h-10 w-10 bg-background rounded-full border-4 border-primary/20 flex items-center justify-center font-black italic text-primary">?</div>
      </div>

      <div className="text-center space-y-6 mb-12">
        <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Vision Fragmented</h1>
        <p className="text-muted-foreground text-lg font-medium max-w-sm mx-auto leading-relaxed">
          Estel couldn't find this specific coordinate in the Jefis archives. It might have moved or is yet to be built. 🌿
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
        <Button 
            variant="outline" 
            className="flex-1 rounded-2xl h-14 font-black uppercase tracking-tighter gap-2"
            onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" /> Return
        </Button>
        <Button 
            className="flex-1 rounded-2xl h-14 font-black uppercase tracking-tighter gap-2 shadow-xl shadow-primary/20"
            asChild
        >
          <Link href="/"><Home className="h-5 w-5" /> Ecosystem Hub</Link>
        </Button>
      </div>
    </div>
  );
}
