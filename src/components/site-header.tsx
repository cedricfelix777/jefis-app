import Link from "next/link";
import { MainNav } from "@/components/main-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchForm } from "./search-form";
import { NotificationBell } from "./notification-bell";
import { Button } from "./ui/button";
import { Star, Gavel } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="fixed top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex flex-1 items-center justify-start">
           <div className="relative flex-1 max-w-sm">
             <SearchForm />
           </div>
        </div>
        <div className="flex flex-none items-center justify-end space-x-2">
          <nav className="flex items-center space-x-1">
            <Button variant="ghost" size="icon" className="relative group" asChild>
                <Link href="/auctions">
                    <Gavel className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse border-2 border-background" />
                    <span className="sr-only">Auctions</span>
                </Link>
            </Button>
            <Button variant="ghost" size="icon" className="relative" asChild>
                <Link href="/?query=events">
                    <Star className="h-5 w-5" />
                    <span className="sr-only">Events</span>
                </Link>
            </Button>
            <NotificationBell />
            <ThemeToggle />
            <MainNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
