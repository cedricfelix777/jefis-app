
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { countries, type Country, type Region } from '@/lib/location-data';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Globe, MapPin, SlidersHorizontal, Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LocationFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = React.useState(false);
  
  const currentCountry = searchParams.get('country') || 'global';
  const currentRegion = searchParams.get('region') || '';

  const selectedCountry = countries.find(c => c.code === currentCountry) || countries[0];

  const handleSelectCountry = (countryCode: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (countryCode === 'global') {
      params.delete('country');
      params.delete('region');
    } else {
      params.set('country', countryCode);
      params.delete('region'); // Reset region when country changes
    }
    router.push(`?${params.toString()}`);
  };

  const handleSelectRegion = (regionQuery: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (regionQuery) {
      params.set('region', regionQuery);
    } else {
      params.delete('region');
    }
    router.push(`?${params.toString()}`);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 h-10 w-10 rounded-full">
          <SlidersHorizontal className={cn("h-5 w-5", (currentCountry !== 'global' || currentRegion) ? "text-primary" : "text-muted-foreground")} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            Global Filter
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex h-[400px] divide-x border-t">
          {/* Country Column */}
          <ScrollArea className="w-1/2 h-full">
            <div className="p-2 space-y-1">
              <p className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Select Country</p>
              {countries.map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleSelectCountry(c.code)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between group",
                    currentCountry === c.code ? "bg-primary/10 text-primary" : "hover:bg-muted"
                  )}
                >
                  <span className="truncate">{c.name}</span>
                  {currentCountry === c.code ? <Check className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-40 transition-opacity" />}
                </button>
              ))}
            </div>
          </ScrollArea>

          {/* Region Column */}
          <ScrollArea className="w-1/2 h-full bg-muted/5">
            <div className="p-2 space-y-1">
              {currentCountry === 'global' ? (
                <div className="flex flex-col items-center justify-center h-[300px] text-center p-4">
                  <Globe className="h-10 w-10 text-muted-foreground opacity-20 mb-3" />
                  <p className="text-xs text-muted-foreground font-medium italic">Global mode shows items from everywhere.</p>
                </div>
              ) : (
                <>
                  <p className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Choose Region</p>
                  <button
                    onClick={() => handleSelectRegion('')}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between",
                      !currentRegion ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <span>All Regions</span>
                    {!currentRegion && <Check className="h-3 w-3" />}
                  </button>
                  {selectedCountry.regions.map((r) => (
                    <button
                      key={r.query}
                      onClick={() => handleSelectRegion(r.query)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between",
                        currentRegion === r.query ? "bg-primary/10 text-primary" : "hover:bg-muted"
                      )}
                    >
                      <span className="truncate">{r.name}</span>
                      {currentRegion === r.query && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </>
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="p-4 bg-muted/30 border-t flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {currentCountry === 'global' ? 'Everywhere' : `${selectedCountry.name}${currentRegion ? `, ${currentRegion}` : ''}`}
            </div>
            <Button size="sm" className="rounded-full font-black uppercase tracking-tighter" onClick={() => setIsOpen(false)}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
