
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Input } from "./ui/input";
import { Search } from "lucide-react";
import type { FormEvent } from "react";

export function SearchForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const defaultSearch = searchParams.get("query")?.toString() || "";
  const currentCategory = searchParams.get('query');
  const currentSubCategory = searchParams.get('subCategory');

  let placeholder = "Search by model, brand, or location...";

  if (currentCategory === 'gadget' && currentSubCategory) {
    placeholder = `Search for items in ${currentSubCategory}...`;
  } else if (currentCategory === 'gadget') {
    placeholder = "Search for gadgets like 'smartwatch'...";
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get("search") as string;
    
    // Preserve existing category/subcategory params when performing a text search
    const params = new URLSearchParams(searchParams.toString());
    if (searchQuery) {
      params.set("query", searchQuery);
    } else {
      // If search is cleared, we might want to go back to a default view
      // or remove the query param, depending on desired behavior.
      // For now, we'll assume clearing search means a general search within the category.
      params.delete("query");
    }

    // Reconstruct the URL with the new search query and existing params
    const newUrl = `/?${params.toString()}`;
    router.push(newUrl);
  };

  // The input should probably not have a default value if we want the placeholder to be effective
  // Or, we decide what the primary "query" is. 'query' is overloaded right now.
  // For now, we'll keep `query` as the text search term.

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        name="search"
        placeholder={placeholder}
        className="pl-10"
        defaultValue={defaultSearch}
      />
    </form>
  );
}

    