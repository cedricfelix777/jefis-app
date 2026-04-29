'use client';

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Sparkles, Construction, Palette, Utensils, Briefcase } from "lucide-react";

export const mainCategories = [
  { name: "All", query: "" },
  { name: "For You", query: "for-you", icon: Sparkles },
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategoryQuery = searchParams.get('query') || '';

  if (pathname !== '/') {
    return null;
  }

  return (
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex items-center h-12 space-x-4 px-4 text-sm">
          {mainCategories.map((category) => (
            <Link
              key={category.name}
              href={category.query === 'for-you' ? '/feeds' : (category.query ? `/?query=${category.query}` : '/')}
              className={cn(
                "px-3 py-1.5 rounded-full transition-colors whitespace-nowrap flex items-center gap-1.5",
                currentCategoryQuery === category.query ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                category.query === 'for-you' && "border-2 border-primary/20 text-primary font-bold hover:bg-primary/10"
              )}
            >
              {category.icon && <category.icon className="h-3.5 w-3.5" />}
              {category.name}
            </Link>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
  );
}
