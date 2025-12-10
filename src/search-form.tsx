"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Input } from "./ui/input";
import { Search } from "lucide-react";
import type { FormEvent } from "react";

export function SearchForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const defaultSearch = searchParams.get("query")?.toString() || "";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get("search") as string;
    if (searchQuery) {
        router.push(`/?query=${searchQuery}`);
    } else {
        router.push(`/`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        name="search"
        placeholder="Search by category, brand, or location..."
        className="pl-10"
        defaultValue={defaultSearch}
      />
    </form>
  );
}

    