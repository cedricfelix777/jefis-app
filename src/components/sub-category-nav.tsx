'use client';

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { mainGroups } from "./category-nav";
import { useMemo, useState, useEffect } from "react";

/**
 * @fileOverview Refined Sub-Category Navigation.
 * Surfaces specific item types based on the active high-level group.
 */

const subCategoryMap: Record<string, { name: string, query: string }[]> = {
  'electronics-motors': [
    { name: 'All Electronics', query: '' },
    { name: 'Phones', query: 'phone' },
    { name: 'Cars & Motors', query: 'car' },
    { name: 'PC & Laptops', query: 'pc' },
    { name: 'Gadgets', query: 'gadget' }
  ],
  'fashion-home': [
    { name: 'All Fashion', query: '' },
    { name: 'Clothes', query: 'clothes' },
    { name: 'Shoes', query: 'shoes' },
    { name: 'Appliances', query: 'appliance' },
    { name: 'Furniture', query: 'furniture' }
  ],
  'trade-services': [
    { name: 'All Trade', query: '' },
    { name: 'Hardware', query: 'hardware' },
    { name: 'Services', query: 'services' },
    { name: 'Construction', query: 'construction' },
    { name: 'Consulting', query: 'consulting' }
  ],
  'life-events': [
    { name: 'All Life', query: '' },
    { name: 'Decoratives', query: 'decoratives' },
    { name: 'Stays & Eats', query: 'stays-eats' },
    { name: 'Events', query: 'events' },
    { name: 'Rentals', query: 'rental' }
  ]
};

export function SubCategoryNav() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setMounted(true);
  }, []);

  const categorySlug = pathname.split('/').pop() || '';
  const currentSubCategory = searchParams.get('subCategory') || '';
  const items = subCategoryMap[categorySlug];

  if (!mounted || !items) return null;

  return (
    <div className="border-t bg-muted/5 py-1" suppressHydrationWarning>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="container flex items-center h-10 space-x-3 text-[10px]">
          {items.map((sub) => (
            <Link
              key={sub.query}
              href={`${pathname}${sub.query ? `?subCategory=${sub.query}` : ''}`}
              className={cn(
                "px-3 py-1 rounded-full transition-all whitespace-nowrap border font-black uppercase tracking-widest",
                currentSubCategory === sub.query
                  ? "bg-primary text-white border-primary shadow-sm" 
                  : "hover:bg-muted text-muted-foreground border-border/50"
              )}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
