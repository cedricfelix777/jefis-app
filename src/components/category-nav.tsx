'use client';

import { useState, useEffect } from 'react';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, Smartphone, Home, Briefcase, Star, LayoutGrid } from "lucide-react";

/**
 * @fileOverview Refined High-Level Category Navigation.
 * Organizes the marketplace into 4 strategic groups.
 * Optimized with Intent-based prefetching.
 */

export const mainGroups = [
  { name: "All", query: "", icon: LayoutGrid },
  { name: "For You", query: "for-you", icon: Sparkles },
  { 
    name: "Electronics & Motors", 
    query: "electronics-motors", 
    icon: Smartphone,
    subCategories: ['phone', 'car', 'pc', 'gadget']
  },
  { 
    name: "Fashion & Home", 
    query: "fashion-home", 
    icon: Home,
    subCategories: ['clothes', 'shoes', 'appliance', 'furniture']
  },
  { 
    name: "Trade & Services", 
    query: "trade-services", 
    icon: Briefcase,
    subCategories: ['hardware', 'services', 'construction', 'consulting']
  },
  { 
    name: "Life & Events", 
    query: "life-events", 
    icon: Star,
    subCategories: ['decoratives', 'stays-eats', 'events', 'rental']
  },
];

export function CategoryNav() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Only show on marketplace-related paths
  if (pathname !== '/' && !pathname.startsWith('/category')) {
    return null;
  }

  return (
    <div suppressHydrationWarning className="bg-background">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex items-center h-14 space-x-4 px-4 text-[10px] font-black uppercase tracking-widest">
          {mainGroups.map((group) => {
            const isActive = (pathname === `/category/${group.query}`) || (pathname === '/' && group.query === '');
            const href = group.query === 'for-you' ? '/feeds' : (group.query ? `/category/${group.query}` : '/');
            
            return (
              <Link
                key={group.name}
                href={href}
                prefetch={false}
                onMouseEnter={() => router.prefetch(href)}
                className={cn(
                  "px-5 py-2.5 rounded-full transition-all whitespace-nowrap flex items-center gap-2 border-2",
                  isActive 
                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105" 
                    : "hover:bg-muted border-transparent text-muted-foreground",
                  group.query === 'for-you' && "border-dashed border-primary/40 text-primary"
                )}
              >
                {group.icon && <group.icon className="h-3.5 w-3.5" />}
                {group.name}
              </Link>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
