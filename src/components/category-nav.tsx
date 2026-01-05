
'use client';

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const categories = [
  { name: "All", query: "" },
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
    <div className="fixed top-16 z-30 w-full border-b bg-background/95 backdrop-blur-sm">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="container flex items-center h-12 space-x-4 text-sm">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.query ? `/?query=${category.query}` : '/'}
              className={cn(
                "px-3 py-1.5 rounded-full transition-colors whitespace-nowrap",
                currentCategoryQuery === category.query ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>
    </div>
  );
}
