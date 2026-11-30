"use client";

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { countries, type Country, type City } from '@/lib/filterConfig';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription
} from '@/components/ui/sheet';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Globe, MapPin, SlidersHorizontal, Check, ChevronRight, X, Zap, User, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * @fileOverview High-Fidelity Regional Filter with Transition Deferral.
 * Optimized with useTransition to ensure a 60FPS fluid UI during route shifts.
 */
export function LocationFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, firestore } = useFirebase();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();
  
  const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: userData } = useDoc<any>(userRef);
  const userHomeCity = userData?.workCity || userData?.city;

  const currentCountryCode = searchParams.get('country') || '';
  const currentCityQuery = searchParams.get('city') || '';

  const selectedCountry = countries.find(c => c.code === currentCountryCode) || null;

  const handleSelectCountry = (countryCode: string) => {
    audioManager.playSFX('click');
    startTransition(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('country', countryCode);
        params.delete('city');
        router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  const handleSelectCity = (cityQuery: string) => {
    audioManager.playSFX('pop');
    startTransition(() => {
        const params = new URLSearchParams(searchParams.toString());
        if (cityQuery) {
          params.set('city', cityQuery);
        } else {
          params.delete('city');
        }
        router.push(`?${params.toString()}`, { scroll: false });
        setIsOpen(false);
    });
  };

  const handleSyncToIdentity = () => {
      if (!userHomeCity) return;
      audioManager.vibrate(50);
      startTransition(() => {
          const params = new URLSearchParams(searchParams.toString());
          params.set('country', 'TZ');
          params.set('city', userHomeCity.toLowerCase().replace(/\s+/g, '-'));
          router.push(`?${params.toString()}`, { scroll: false });
          setIsOpen(false);
          audioManager.playSFX('victory');
      });
  };

  const handleClearAll = () => {
    startTransition(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('country');
        params.delete('city');
        router.push(`?${params.toString()}`, { scroll: false });
        setIsOpen(false);
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="shrink-0 h-10 w-10 rounded-full hover:bg-primary/5 transition-all active:scale-90"
        >
          {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
          ) : (
              <SlidersHorizontal className={cn(
                "h-5 w-5 transition-colors", 
                (currentCountryCode || currentCityQuery) ? "text-primary" : "text-muted-foreground"
              )} />
          )}
        </Button>
      </SheetTrigger>
      <SheetContent 
        side="bottom" 
        className="h-[90dvh] rounded-t-[3.5rem] border-none p-0 overflow-hidden bg-background z-[300] shadow-[0_-20px_50px_rgba(0,0,0,0.1)]"
      >
        <div className="flex flex-col h-full">
          <SheetHeader className="p-8 pb-4 bg-muted/20 border-b shrink-0">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <Globe className="h-6 w-6" />
                </div>
                <div className="text-left">
                    <SheetTitle className="text-3xl font-black italic uppercase tracking-tighter text-primary leading-none">
                        Region Selection
                    </SheetTitle>
                    <SheetDescription className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mt-1">Ecosystem Coordinate Filter</SheetDescription>
                </div>
              </div>
              <Button 
                variant="ghost" 
                onClick={handleClearAll} 
                className="text-[10px] uppercase font-black tracking-widest text-primary hover:bg-primary/5 h-10 px-6 rounded-full"
              >
                Clear Node
              </Button>
            </div>
          </SheetHeader>
          
          <div className="flex flex-1 overflow-hidden divide-x">
            <ScrollArea className="w-1/2 h-full bg-muted/5">
              <div className="p-4 space-y-1">
                <p className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Global Countries</p>
                {countries.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleSelectCountry(c.code)}
                    disabled={isPending}
                    className={cn(
                      "w-full text-left px-4 py-3.5 rounded-2xl text-sm font-bold transition-all flex items-center justify-between group",
                      currentCountryCode === c.code ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02] z-10" : "hover:bg-muted text-foreground/70"
                    )}
                  >
                    <span className="truncate">{c.name}</span>
                    {currentCountryCode === c.code ? (
                        <Check className="h-4 w-4 shrink-0" />
                    ) : (
                        <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-40 transition-opacity" />
                    )}
                  </button>
                ))}
              </div>
              <ScrollBar orientation="vertical" />
            </ScrollArea>

            <ScrollArea className="w-1/2 h-full bg-background">
              <div className="p-4 space-y-1">
                {!selectedCountry ? (
                  <div className="flex flex-col items-center justify-center h-[50dvh] text-center p-8 opacity-20">
                    <MapPin className="h-16 w-16 mb-4" />
                    <div className="space-y-1">
                        <p className="text-sm font-black uppercase tracking-widest">Awaiting Country</p>
                        <p className="text-[10px] font-medium leading-relaxed italic">"Select a country node to reveal specific city coordinates."</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Local Cities</p>
                    
                    {userHomeCity && selectedCountry.code === 'TZ' && (
                        <button
                            onClick={handleSyncToIdentity}
                            disabled={isPending}
                            className="w-full text-left px-4 py-3.5 mb-2 rounded-2xl text-sm font-black italic uppercase tracking-tighter bg-primary/5 text-primary border border-primary/20 flex items-center justify-between animate-in zoom-in-95"
                        >
                            <span className="flex items-center gap-2">
                                <User className="h-4 w-4" /> Home Node: {userHomeCity}
                            </span>
                            <Zap className="h-3 w-3 animate-pulse" />
                        </button>
                    )}

                    <button
                      onClick={() => handleSelectCity('')}
                      disabled={isPending}
                      className={cn(
                        "w-full text-left px-4 py-3.5 rounded-2xl text-sm font-bold transition-all flex items-center justify-between",
                        !currentCityQuery ? "bg-primary/10 text-primary border border-primary/20" : "hover:bg-muted"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <Globe className="h-3 w-3" /> All Cities
                      </span>
                      {!currentCityQuery && <Check className="h-4 w-4" />}
                    </button>

                    {selectedCountry.cities.map((city) => {
                      const isHome = userHomeCity?.toLowerCase() === city.name.toLowerCase();
                      return (
                        <button
                          key={city.query}
                          onClick={() => handleSelectCity(city.query)}
                          disabled={isPending}
                          className={cn(
                            "w-full text-left px-4 py-3.5 rounded-2xl text-sm font-bold transition-all flex items-center justify-between",
                            currentCityQuery === city.query ? "bg-primary/10 text-primary border border-primary/20" : "hover:bg-muted",
                            isHome && "text-primary"
                          )}
                        >
                          <span className="truncate flex items-center gap-2">
                              {city.name}
                              {isHome && <User className="h-3 w-3 opacity-40" />}
                          </span>
                          {currentCityQuery === city.query && <Check className="h-4 w-4" />}
                        </button>
                      );
                    })}
                  </>
                )}
              </div>
              <ScrollBar orientation="vertical" />
            </ScrollArea>
          </div>

          <footer className="p-8 bg-muted/10 border-t shrink-0 pb-12">
              <div className="max-w-md mx-auto flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm font-black italic uppercase tracking-tighter truncate text-muted-foreground">
                      <MapPin className="h-5 w-5 shrink-0 text-primary" />
                      {selectedCountry ? (
                        <span className="truncate">
                            {selectedCountry.name}
                            {currentCityQuery ? ` • ${selectedCountry.cities.find(c => c.query === currentCityQuery)?.name}` : ' (All Cities)'}
                        </span>
                      ) : 'Awaiting Filter selection'}
                  </div>
                  <Button 
                    className="rounded-full px-10 h-12 font-black uppercase italic tracking-widest shadow-xl"
                    onClick={() => setIsOpen(false)}
                    disabled={isPending}
                  >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply Sync"}
                  </Button>
              </div>
          </footer>
        </div>
      </SheetContent>
    </Sheet>
  );
}
