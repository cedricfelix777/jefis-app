
'use client';

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const categories = [
  { nameKey: "categories.all", query: "" },
  { nameKey: "categories.phones", query: "phone" },
  { nameKey: "categories.pcs", query: "pc" },
  { nameKey: "categories.gadgets", query: "gadget" },
  { nameKey: "categories.clothes", query: "clothes" },
  { nameKey: "categories.shoes", query: "shoes" },
  { nameKey: "categories.appliances", query: "appliance" },
  { nameKey: "categories.furniture", query: "furniture" },
  { nameKey: "categories.hardware", query: "hardware" },
];

export function CategoryNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategoryQuery = searchParams.get('query') || '';
  const { t } = useLanguage();

  if (pathname !== '/') {
    return null;
  }

  return (
    <div className="fixed top-16 z-30 w-full border-b bg-background/95 backdrop-blur-sm">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="container flex items-center h-12 space-x-4 text-sm">
          {categories.map((category) => (
            <Link
              key={category.nameKey}
              href={category.query ? `/?query=${category.query}` : '/'}
              className={cn(
                "px-3 py-1.5 rounded-full transition-colors whitespace-nowrap",
                currentCategoryQuery === category.query ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              )}
            >
              {t(category.nameKey)}
            </Link>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>
    </div>
  );
}
