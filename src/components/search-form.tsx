
"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Input } from "./ui/input";
import { Search } from "lucide-react";
import type { FormEvent } from "react";
import { LocationFilter } from "./location-filter";

export function SearchForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const defaultSearch = searchParams.get("query")?.toString() || "";
  const currentCategory = searchParams.get('query');
  const currentSubCategory = searchParams.get('subCategory');

  let placeholder = "Search by model, brand, or location...";

  if (pathname === '/socialize' || pathname === '/reels') {
    placeholder = "Search posts, users, or #hashtags...";
  } else if (pathname.startsWith('/messages')) {
    placeholder = "Search groups, user names, or communities...";
  } else if (currentCategory === 'gadget' && currentSubCategory) {
    placeholder = `Search for items in ${currentSubCategory}...`;
  } else if (currentCategory === 'gadget') {
    placeholder = "Search for gadgets like 'smartwatch'...";
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get("search") as string;
    
    // Preserve existing category/subcategory/location params when performing a text search
    const params = new URLSearchParams(searchParams.toString());
    
    // The search logic will differ based on the page
    let targetPath = '/';
    if (pathname === '/socialize' || pathname === '/reels' || pathname.startsWith('/messages')) {
        targetPath = pathname;
    }
    
    if (searchQuery) {
      params.set("query", searchQuery);
    } else {
      params.delete("query");
    }

    const newUrl = `${targetPath}?${params.toString()}`;
    router.push(newUrl);
  };

  return (
    <div className="flex items-center gap-2 w-full">
      <form onSubmit={handleSubmit} className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          name="search"
          placeholder={placeholder}
          className="pl-10 rounded-full"
          defaultValue={defaultSearch}
        />
      </form>
      <LocationFilter />
    </div>
  );
}
