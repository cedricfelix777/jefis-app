
'use client';

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { serviceSubCategories } from "@/lib/data";

export function SubCategoryNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategoryQuery = searchParams.get('query') || '';
  const currentSubCategoryQuery = searchParams.get('subCategory') || '';

  if (pathname !== '/' || currentCategoryQuery !== 'services') {
    return null;
  }
  
  const createQueryString = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set(name, value)
    return params.toString()
  }

  return (
    <div className="border-t">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="container flex items-center h-11 space-x-4 text-xs">
          {Object.values(serviceSubCategories).map((category) => (
            <Link
              key={category.query}
              href={`/?${createQueryString('subCategory', category.query)}`}
              className={cn(
                "px-2.5 py-1 rounded-full transition-colors whitespace-nowrap border",
                currentSubCategoryQuery === category.query ? "bg-secondary text-secondary-foreground border-transparent" : "hover:bg-muted/50"
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
