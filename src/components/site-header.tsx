import Link from "next/link";
import Image from "next/image";
import { MainNav } from "@/components/main-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchForm } from "./search-form";
import { NotificationBell } from "./notification-bell";
import { Button } from "./ui/button";
import { Gamepad2, ShieldCheck, Zap } from "lucide-react";

/**
 * @fileOverview High-Fidelity Site Header.
 * Optimized for Jefis branding and high-speed navigation.
 */
export function SiteHeader() {
  return (
    <header className="fixed top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm shadow-sm transition-all duration-300">
      <div className="container flex h-16 items-center space-x-4">
        <div className="flex flex-1 items-center justify-start min-w-0 gap-4">
           <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="relative h-10 w-10 rounded-full overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
                <Image 
                  src="/logo.png" 
                  alt="Jefis" 
                  fill 
                  priority={true}
                  sizes="40px"
                  className="object-cover" 
                />
              </div>
              <div className="hidden md:flex flex-col">
                <span className="font-black italic uppercase tracking-tighter text-primary leading-none">Jefis</span>
                <span className="text-[8px] font-bold uppercase tracking-widest opacity-40">Digital Ecosystem</span>
              </div>
           </Link>
           <div className="relative flex-1 max-w-md w-full">
             <SearchForm />
           </div>
        </div>
        <div className="flex flex-none items-center justify-end gap-1 md:gap-2">
          <nav className="flex items-center gap-0.5 md:gap-1">
            <Button variant="ghost" size="icon" className="relative hidden xs:inline-flex rounded-full text-primary/60 hover:text-primary" asChild title="Security Protocol">
                <Link href="/security">
                    <ShieldCheck className="h-5 w-5" />
                </Link>
            </Button>
            <Button id="gaming-zone-link" variant="ghost" size="icon" className="hidden sm:inline-flex rounded-full text-primary/60 hover:text-primary" asChild title="Gaming Zone">
                <Link href="/gaming">
                    <Gamepad2 className="h-5 w-5" />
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
