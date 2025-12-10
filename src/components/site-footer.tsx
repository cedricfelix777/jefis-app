import { UserNav } from "@/components/user-nav";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="fixed bottom-0 z-40 w-full border-t bg-background/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="font-bold text-lg font-headline text-primary">
          Simu Ze2
        </Link>
        <UserNav />
      </div>
    </footer>
  );
}
