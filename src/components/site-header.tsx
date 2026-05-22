import Link from "next/link";
import Image from "next/image";
import { MainNav } from "@/components/main-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchForm } from "./search-form";
import { NotificationBell } from "./notification-bell";
import { Button } from "./ui/button";
import { Star, Gamepad2, ShieldCheck } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="fixed top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm shadow-sm transition-all duration-300">
      <div className="container flex h-16 items-center space-x-4">
        <div className="flex flex-1 items-center justify-start min-w-0 gap-4">
           <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="relative h-8 w-8 rounded-full overflow-hidden shadow-sm transition-transform group-hover:scale-110 border border-primary/10">
                <Image src="/logo.png" alt="Jefis" fill className="object-cover" />
              </div>
              <span className="hidden md:inline font-black italic uppercase tracking-tighter text-primary">Jefis</span>
           </Link>
           <div className="relative flex-1 max-w-md w-full">
             <SearchForm />
           </div>
        </div>
        <div className="flex flex-none items-center justify-end gap-1 md:gap-2">
          <nav className="flex items-center gap-0.5 md:gap-1">
            <Button variant="ghost" size="icon" className="relative hidden xs:inline-flex rounded-full" asChild title="Security Protocol">
                <Link href="/security">
                    <ShieldCheck className="h-5 w-5 text-primary opacity-60 hover:opacity-100" />
                </Link>
            </Button>
            <Button variant="ghost" size="icon" className="relative hidden xs:inline-flex rounded-full" asChild title="Live Events">
                <Link href="/?query=events">
                    <Star className="h-5 w-5 text-amber-500" />
                    <span className="sr-only">Events</span>
                </Link>
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex rounded-full" asChild title="Gaming Zone">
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
