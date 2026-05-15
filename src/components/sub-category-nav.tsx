'use client';

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { 
  carSubCategories, 
  serviceSubCategories, 
  phoneSubCategories, 
  pcSubCategories, 
  gadgetSubCategories, 
  clothesSubCategories, 
  shoeSubCategories, 
  applianceSubCategories, 
  furnitureSubCategories, 
  hardwareSubCategories, 
  constructionSubCategories,
  decorativeSubCategories,
  staysEatsSubCategories,
  consultingSubCategories,
  rentalSubCategories,
  type SubCategory 
} from "@/lib/data";
import { useMemo, useState, useEffect } from "react";

export function SubCategoryNav() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategoryQuery = searchParams.get('query') || '';
  const currentSubCategoryQuery = searchParams.get('subCategory') || '';

  useEffect(() => {
    setMounted(true);
  }, []);

  const subCategories: Record<string, SubCategory> | null = useMemo(() => {
    switch (currentCategoryQuery) {
      case 'rental': return rentalSubCategories;
      case 'services': return serviceSubCategories;
      case 'phone': return phoneSubCategories;
      case 'pc': return pcSubCategories;
      case 'gadget': return gadgetSubCategories;
      case 'clothes': return clothesSubCategories;
      case 'shoes': return shoeSubCategories;
      case 'appliance': return applianceSubCategories;
      case 'furniture': return furnitureSubCategories;
      case 'hardware': return hardwareSubCategories;
      case 'car': return carSubCategories;
      case 'construction': return constructionSubCategories;
      case 'decoratives': return decorativeSubCategories;
      case 'stays-eats': return staysEatsSubCategories;
      case 'consulting': return consultingSubCategories;
      default: return null;
    }
  }, [currentCategoryQuery]);

  if (!mounted) {
    return null;
  }

  if (pathname !== '/' || !subCategories) {
    return null;
  }
  
  const createQueryString = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }
    return params.toString()
  }

  return (
    <div className="border-t bg-muted/5" suppressHydrationWarning>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="container flex items-center h-11 space-x-4 text-xs">
          {Object.values(subCategories).map((category) => (
            <Link
              key={category.query}
              href={`/?${createQueryString('subCategory', category.query)}`}
              className={cn(
                "px-3 py-1.5 rounded-full transition-all whitespace-nowrap border font-bold uppercase tracking-tighter",
                currentSubCategoryQuery === category.query || (!currentSubCategoryQuery && category.query === '')
                  ? "bg-primary text-primary-foreground border-transparent shadow-sm" 
                  : "hover:bg-muted/50 text-muted-foreground border-border/50"
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
