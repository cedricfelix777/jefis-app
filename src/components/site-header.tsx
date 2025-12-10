import { Search, Bot, Bell, Home } from "lucide-react";
import Link from "next/link";

import { MainNav } from "@/components/main-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex flex-1 items-center justify-start">
           <div className="relative flex-1 max-w-sm">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input placeholder="Search phones..." className="pl-10" />
           </div>
        </div>
        <div className="flex flex-none items-center justify-end space-x-2">
          <nav className="flex items-center space-x-1">
             <Link href="/" passHref>
                <Button variant="ghost" size="icon" aria-label="Home">
                    <Home className="h-5 w-5" />
                </Button>
             </Link>
             <Link href="/chatbot" passHref>
                <Button variant="ghost" size="icon" aria-label="Chatbot">
                    <Bot className="h-5 w-5" />
                </Button>
             </Link>
             <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Notifications">
                        <Bell className="h-5 w-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent>
                    <div className="p-6">
                        <h3 className="font-semibold text-lg">Notifications</h3>
                        <div className="mt-4 text-center text-sm text-muted-foreground pt-8">
                            <p>No new notifications.</p>
                        </div>
                    </div>
                </SheetContent>
             </Sheet>
            <LanguageSwitcher />
            <ThemeToggle />
            <MainNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
