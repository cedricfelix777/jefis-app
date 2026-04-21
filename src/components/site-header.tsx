
import Link from "next/link";
import { MainNav } from "@/components/main-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchForm } from "./search-form";
import { NotificationBell } from "./notification-bell";
import { Button } from "./ui/button";
import { Star, Gamepad2 } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="fixed top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm shadow-sm transition-all duration-300">
      <div className="container flex h-16 items-center space-x-4">
        <div className="flex flex-1 items-center justify-start min-w-0">
           <div className="relative flex-1 max-w-md w-full">
             <SearchForm />
           </div>
        </div>
        <div className="flex flex-none items-center justify-end gap-1 md:gap-2">
          <nav className="flex items-center gap-0.5 md:gap-1">
            <Button variant="ghost" size="icon" className="relative hidden xs:inline-flex" asChild>
                <Link href="/?query=events">
                    <Star className="h-5 w-5 text-amber-500" />
                    <span className="sr-only">Events</span>
                </Link>
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex" asChild>
                <Link href="/gaming">
                    <Gamepad2 className="h-5 w-5 text-primary" />
                    <span className="sr-only">Gaming Zone</span>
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
