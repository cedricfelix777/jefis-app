import { MainNav } from "@/components/main-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { SearchForm } from "./search-form";
import { NotificationBell } from "./notification-bell";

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
            <NotificationBell />
            <LanguageSwitcher />
            <ThemeToggle />
            <MainNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
