"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Input } from "./ui/input";
import { Search, Loader2, Zap } from "lucide-react";
import { useState, useEffect, type FormEvent, useTransition } from "react";
import { LocationFilter } from "./location-filter";
import { useToast } from "@/hooks/use-toast";

/**
 * @fileOverview Debounced Global Search with simplified user guidance.
 * Optimized with useTransition to decouple UI feedback from route compilation.
 */

export function SearchForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchQuery] = useState(searchParams.get("query")?.toString() || "");
  const [localLoading, setLocalLoading] = useState(false);

  // High-Fidelity Debounce Logic
  useEffect(() => {
    if (!searchTerm.trim() || searchTerm === searchParams.get("query")) {
        setLocalLoading(false);
        return;
    }

    setLocalLoading(true);
    const handler = setTimeout(() => {
      executeSearch(searchTerm);
    }, 600); 

    return () => clearTimeout(handler);
  }, [searchTerm, searchParams]);

  const executeSearch = async (queryStr: string) => {
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryStr })
      });

      const result = await response.json();

      // Start Transition: Decouple the navigation from the UI thread
      startTransition(() => {
          if (result.type === 'redirect') {
            toast({ 
              title: "Intelligent Match ✨", 
              description: result.message,
              icon: <Zap className="h-4 w-4 text-primary" />
            });
            router.push(result.path);
          } else {
            const params = new URLSearchParams(searchParams.toString());
            params.set("query", queryStr);
            router.push(`${pathname}?${params.toString()}`, { scroll: false });
          }
          setLocalLoading(false);
      });
    } catch (err) {
      console.error("Search failed:", err);
      setLocalLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    executeSearch(searchTerm);
  };

  return (
    <div className="flex items-center gap-2 w-full">
      <form onSubmit={handleSubmit} className="relative flex-1 group">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          {(localLoading || isPending) ? (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          ) : (
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          )}
        </div>
        <Input
          id="global-search-input"
          name="search"
          placeholder="Find products, services, or tools..."
          className="pl-10 rounded-full bg-muted/50 border-none h-11 focus-visible:ring-1"
          value={searchTerm}
          onChange={(e) => setSearchQuery(e.target.value)}
          disabled={localLoading || isPending}
          autoComplete="off"
        />
      </form>
      <LocationFilter />
    </div>
  );
}
