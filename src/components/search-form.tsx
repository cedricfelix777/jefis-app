"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Input } from "./ui/input";
import { Search, Loader2, Zap } from "lucide-react";
import { useState, type FormEvent } from "react";
import { LocationFilter } from "./location-filter";
import { useToast } from "@/hooks/use-toast";

export function SearchForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const [isSearching, setIsSearching] = useState(false);
  const defaultSearch = searchParams.get("query")?.toString() || "";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get("search") as string;
    
    if (!searchQuery.trim()) return;

    setIsSearching(true);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery })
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
        params.set("query", searchQuery);
        router.push(`${pathname}?${params.toString()}`);
      }
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setIsSearching(false);
    }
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
          name="search"
          placeholder="Search items, tools, or ask Estel..."
          className="pl-10 rounded-full bg-muted/50 border-none h-11 focus-visible:ring-1"
          defaultValue={defaultSearch}
          disabled={isSearching}
        />
      </form>
      <LocationFilter />
    </div>
  );
}
