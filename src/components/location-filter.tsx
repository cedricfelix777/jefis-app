
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { countries, type Country, type City } from '@/lib/filterConfig';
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
  
  const currentCountryCode = searchParams.get('country') || '';
  const currentCityQuery = searchParams.get('city') || '';

  const selectedCountry = countries.find(c => c.code === currentCountryCode) || null;

  const handleSelectCountry = (countryCode: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('country', countryCode);
    params.delete('city'); // Reset city when country changes
    router.push(`?${params.toString()}`);
  };

  const handleSelectCity = (cityQuery: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (cityQuery) {
      params.set('city', cityQuery);
    } else {
      params.delete('city');
    }
    router.push(`?${params.toString()}`);
    setIsOpen(false);
  };

  const handleClearAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('country');
    params.delete('city');
    router.push(`?${params.toString()}`);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 h-10 w-10 rounded-full">
          <SlidersHorizontal className={cn("h-5 w-5", (currentCountryCode || currentCityQuery) ? "text-primary" : "text-muted-foreground")} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
              <Globe className="h-6 w-6 text-primary" />
              Regional Filter
            </DialogTitle>
            <Button variant="link" onClick={handleClearAll} className="text-[10px] uppercase font-black tracking-widest text-muted-foreground h-auto p-0">Clear All</Button>
          </div>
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
                    currentCountryCode === c.code ? "bg-primary/10 text-primary" : "hover:bg-muted"
                  )}
                >
                  <span className="truncate">{c.name}</span>
                  {currentCountryCode === c.code ? <Check className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-40 transition-opacity" />}
                </button>
              ))}
            </div>
          </ScrollArea>

          {/* City Column */}
          <ScrollArea className="w-1/2 h-full bg-muted/5">
            <div className="p-2 space-y-1">
              {!selectedCountry ? (
                <div className="flex flex-col items-center justify-center h-[300px] text-center p-4 opacity-40">
                  <MapPin className="h-10 w-10 mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">Choose a country to see cities</p>
                </div>
              ) : (
                <>
                  <p className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Choose City</p>
                  <button
                    onClick={() => handleSelectCity('')}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between",
                      !currentCityQuery ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <span>All Cities</span>
                    {!currentCityQuery && <Check className="h-3 w-3" />}
                  </button>
                  {selectedCountry.cities.map((city) => (
                    <button
                      key={city.query}
                      onClick={() => handleSelectCity(city.query)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between",
                        currentCityQuery === city.query ? "bg-primary/10 text-primary" : "hover:bg-muted"
                      )}
                    >
                      <span className="truncate">{city.name}</span>
                      {currentCityQuery === city.query && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </>
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="p-4 bg-muted/30 border-t flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground truncate max-w-[70%]">
                <MapPin className="h-3 w-3 shrink-0 text-primary" />
                {selectedCountry ? (
                  <span className="truncate">{selectedCountry.name}{currentCityQuery ? `, ${selectedCountry.cities.find(c => c.query === currentCityQuery)?.name}` : ' (All Cities)'}</span>
                ) : 'Select Location'}
            </div>
            <Button size="sm" className="rounded-full font-black uppercase tracking-tighter" onClick={() => setIsOpen(false)}>Apply</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
