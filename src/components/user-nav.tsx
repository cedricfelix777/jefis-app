"use client";

import React, { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUser } from "@/firebase";
import { User as UserIcon } from "lucide-react";
import Link from "next/link";
import { ProfileQuickDrawer } from "./layout/ProfileQuickDrawer";

/**
 * @fileOverview High-Fidelity Profile Tab Node.
 * ADJUSTED: Minimal styling to align correctly next to the Jefis Logo.
 */
export function UserNav() {
  const { user, isUserLoading } = useUser();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  if (isUserLoading) {
    return (
        <div className="h-9 w-9 rounded-full bg-muted animate-pulse border-2 border-muted/20" />
    );
  }

  if (!user) {
    return (
        <Button asChild variant="ghost" className="rounded-full h-9 px-4 font-black uppercase italic tracking-tighter text-primary hover:bg-primary/5 active:scale-95 transition-all text-[11px] border-2 border-primary/10">
          <Link href="/login">Sign In</Link>
        </Button>
    );
  }

  return (
    <>
      <Button 
        variant="ghost" 
        onClick={() => setIsDrawerOpen(true)}
        className="relative h-10 w-10 rounded-full ring-2 ring-primary/10 p-0 overflow-hidden transition-all hover:ring-primary/40 active:scale-90 shadow-md"
      >
        <Avatar className="h-full w-full">
          <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "Member"} className="object-cover" />
          <AvatarFallback className="font-black italic uppercase bg-primary/5 text-primary text-xs">
            {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
      </Button>

      <ProfileQuickDrawer 
        isOpen={isDrawerOpen} 
        onOpenChange={setIsDrawerOpen} 
      />
    </>
  );
}
