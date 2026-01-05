

'use client';

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { carSubCategories, serviceSubCategories, phoneSubCategories, pcSubCategories, gadgetSubCategories, clothesSubCategories, shoeSubCategories, applianceSubCategories, furnitureSubCategories, hardwareSubCategories, type SubCategory } from "@/lib/data";
import { useMemo } from "react";

export function SubCategoryNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategoryQuery = searchParams.get('query') || '';
  const currentSubCategoryQuery = searchParams.get('subCategory') || '';

  const subCategories: Record<string, SubCategory> | null = useMemo(() => {
    if (currentCategoryQuery === 'services') {
      return serviceSubCategories;
    }
    if (currentCategoryQuery === 'phone') {
      return phoneSubCategories;
    }
    if (currentCategoryQuery === 'pc') {
      return pcSubCategories;
    }
    if (currentCategoryQuery === 'gadget') {
      return gadgetSubCategories;
    }
    if (currentCategoryQuery === 'clothes') {
      return clothesSubCategories;
    }
    if (currentCategoryQuery === 'shoes') {
      return shoeSubCategories;
    }
    if (currentCategoryQuery === 'appliance') {
      return applianceSubCategories;
    }
    if (currentCategoryQuery === 'furniture') {
        return furnitureSubCategories;
    }
    if (currentCategoryQuery === 'hardware') {
      return hardwareSubCategories;
    }
    if (currentCategoryQuery === 'car') {
      return carSubCategories;
    }
    return null;
  }, [currentCategoryQuery]);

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
    <div className="border-t">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="container flex items-center h-11 space-x-4 text-xs">
          {Object.values(subCategories).map((category) => (
            <Link
              key={category.query}
              href={`/?${createQueryString('subCategory', category.query)}`}
              className={cn(
                "px-2.5 py-1 rounded-full transition-colors whitespace-nowrap border",
                currentSubCategoryQuery === category.query || (!currentSubCategoryQuery && category.query === '')
                  ? "bg-secondary text-secondary-foreground border-transparent" 
                  : "hover:bg-muted/50"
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

    

    
