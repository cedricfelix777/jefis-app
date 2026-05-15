import * as React from "react";
import Link from "next/link";
import { EllipsisVertical, Bookmark, Shield, UserCircle, Settings, ShieldAlert } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { DropdownMenuSeparator } from "./ui/dropdown-menu";

export function MainNav() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical className="h-6 w-6" />
          <span className="sr-only">Open main menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-[1.5rem] p-2 shadow-2xl">
        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Ecosystem Navigation</DropdownMenuLabel>
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/feeds" className="gap-2">Feeds</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/saved" className="gap-2"><Bookmark className="h-4 w-4"/> Saved Items</Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/admin" className="gap-2 text-red-600 font-bold"><ShieldAlert className="h-4 w-4"/> Admin Center</Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/settings" className="gap-2"><Settings className="h-4 w-4"/> App Settings</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/settings/privacy" className="gap-2"><Shield className="h-4 w-4"/> Privacy Center</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/profile/edit" className="gap-2"><UserCircle className="h-4 w-4"/> Edit My Vibe</Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/about">About Us</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/how-to-use">How to Use</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/help">Help &amp; Support</Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild className="rounded-xl">
          <Link href="/login" className="font-bold text-primary italic">Login / Sign Up</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DropdownMenuLabel({ children, className }: any) {
    return <div className={cn("px-2 py-1.5 text-sm font-semibold", className)}>{children}</div>
}

import { cn } from "@/lib/utils";
