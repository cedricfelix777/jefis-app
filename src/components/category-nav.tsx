'use client';

import { useState, useEffect } from 'react';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Sparkles, Construction, Palette, Utensils, Briefcase, Home } from "lucide-react";

export const mainCategories = [
  { name: "All", query: "" },
  { name: "For You", query: "for-you", icon: Sparkles },
  { name: "Rentals", query: "rental", icon: Home },
  { name: "Construction", query: "construction", icon: Construction },
  { name: "Decoratives", query: "decoratives", icon: Palette },
  { name: "Stays & Eats", query: "stays-eats", icon: Utensils },
  { name: "Consulting", query: "consulting", icon: Briefcase },
  { name: "Events", query: "events" },
  { name: "Phones", query: "phone" },
  { name: "Cars & Motors", query: "car" },
  { name: "PCs", query: "pc" },
  { name: "Gadgets", query: "gadget" },
  { name: "Clothes/Fittings", query: "clothes" },
  { name: "Shoes", query: "shoes" },
  { name: "Home Appliances", query: "appliance" },
  { name: "Furniture", query: "furniture" },
  { name: "Hardware", query: "hardware" },
  { name: "Services", query: "services" },
];

export function CategoryNav() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  if (pathname !== '/' && !pathname.startsWith('/category')) {
    return null;
  }

  return (
    <div suppressHydrationWarning>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex items-center h-12 space-x-4 px-4 text-[10px] font-black uppercase tracking-widest">
          {mainCategories.map((category) => (
            <Link
              key={category.name}
              href={category.query === 'for-you' ? '/feeds' : (category.query ? `/category/${category.query}` : '/')}
              className={cn(
                "px-4 py-2 rounded-full transition-all whitespace-nowrap flex items-center gap-1.5 border-2",
                (pathname === `/category/${category.query}` || (pathname === '/' && category.query === '')) 
                  ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105" 
                  : "hover:bg-muted border-transparent text-muted-foreground",
                category.query === 'for-you' && "border-dashed border-primary/40 text-primary hover:bg-primary/5"
              )}
            >
              {category.icon && <category.icon className="h-3 w-3" />}
              {category.name}
            </Link>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
