"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Input } from "./ui/input";
import { Search, Loader2, Zap } from "lucide-react";
import { useState, useEffect, type FormEvent } from "react";
import { LocationFilter } from "./location-filter";
import { useToast } from "@/hooks/use-toast";

/**
 * @fileOverview Debounced Global Search.
 * Prevents expensive Firestore lookups by delaying the query 500ms after user input.
 */

export function SearchForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchQuery] = useState(searchParams.get("query")?.toString() || "");

  // High-Fidelity Debounce Logic
  useEffect(() => {
    if (!searchTerm.trim() || searchTerm === searchParams.get("query")) return;

    const handler = setTimeout(() => {
      executeSearch(searchTerm);
    }, 500); // 500ms Debounce

    return () => clearTimeout(handler);
  }, [searchTerm]);

  const executeSearch = async (queryStr: string) => {
    setIsSearching(true);
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryStr })
      });

      const result = await response.json();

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
        router.push(`${pathname}?${params.toString()}`);
      }
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setIsSearching(false);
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
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          ) : (
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          )}
        </div>
        <Input
          id="global-search-input"
          name="search"
          placeholder="Search items, tools, or ask Estel..."
          className="pl-10 rounded-full bg-muted/50 border-none h-11 focus-visible:ring-1"
          value={searchTerm}
          onChange={(e) => setSearchQuery(e.target.value)}
          disabled={isSearching}
        />
      </form>
      <LocationFilter />
    </div>
  );
}
