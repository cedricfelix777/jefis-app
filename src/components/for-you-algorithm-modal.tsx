'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog';
import { Info, Sparkles, TrendingUp, MapPin, Star, Clock, Zap } from 'lucide-react';
import { Button } from './ui/button';

export function ForYouAlgorithmModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
          <Info className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden">
        <DialogHeader className="bg-primary p-6 text-white text-center space-y-2">
          <Sparkles className="mx-auto h-10 w-10 mb-2 animate-pulse" />
          <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">
            Personalization Engine
          </DialogTitle>
          <DialogDescription className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">How "For You" Works</DialogDescription>
        </DialogHeader>
        <div className="p-8 space-y-6">
          <p className="text-sm text-muted-foreground leading-relaxed font-medium">
            Estel AI learns from your activity to prioritize the products you're most likely to love.
          </p>

          <div className="space-y-4">
            <AlgorithmPoint 
              icon={<TrendingUp className="h-4 w-4 text-blue-500"/>} 
              title="Activity Weights" 
              desc="Views (10%), Saves (30%), and Likes (40%) determine category priority." 
            />
            <AlgorithmPoint 
              icon={<Star className="h-4 w-4 text-yellow-500 fill-yellow-500"/>} 
              title="Seller Reputation" 
              desc="Higher-rated (4.5+) and verified sellers get priority positioning." 
            />
            <AlgorithmPoint 
              icon={<MapPin className="h-4 w-4 text-red-500"/>} 
              title="Regional Local" 
              desc="We prioritize sellers in your most searched or filtered regions." 
            />
            <AlgorithmPoint 
              icon={<Clock className="h-4 w-4 text-green-500"/>} 
              title="Recency Focus" 
              desc="Newest listings appear first. Items over 30 days old appear less often." 
            />
          </div>

          <div className="bg-muted/50 p-4 rounded-2xl border border-dashed text-center">
            <p className="text-xs font-bold italic text-primary">
              "The more you interact, the smarter I become! 🌿✨" — Estel
            </p>
          </div>

          <Button className="w-full rounded-xl font-black uppercase tracking-tighter h-12" onClick={() => {}}>
            Got It
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AlgorithmPoint({ icon, title, desc }: any) {
  return (
    <div className="flex items-start gap-4">
      <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-sm font-black uppercase tracking-tight italic">{title}</p>
        <p className="text-xs text-muted-foreground leading-snug">{desc}</p>
      </div>
    </div>
  );
}
