"use client";

import React, { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUser, useFirebase } from "@/firebase";
import { User as UserIcon } from "lucide-react";
import Link from "next/link";
import { ProfileQuickDrawer } from "./layout/ProfileQuickDrawer";

/**
 * @fileOverview High-Fidelity Profile Tab Node.
 * Manages the transition between "Sign In" gateway and the "Profile Quick-Drawer".
 */
export function UserNav() {
  const { user, isUserLoading } = useUser();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Stage 1: Initial Sync Pulse (Loading)
  if (isUserLoading) {
    return (
        <div className="h-8 w-8 rounded-full bg-muted animate-pulse border-2 border-muted/20 ml-1" />
    );
  }

  // Stage 2: Public Access (Logged Out)
  if (!user) {
    return (
        <Button asChild variant="ghost" className="rounded-full h-8 px-3 font-black uppercase italic tracking-tighter text-primary hover:bg-primary/5 active:scale-95 transition-all text-[10px] ml-1">
          <Link href="/login">Sign In</Link>
        </Button>
    );
  }

  // Stage 3: Member Identity (Logged In) - Triggers Drawer
  return (
    <>
      <Button 
        variant="ghost" 
        onClick={() => setIsDrawerOpen(true)}
        className="relative h-9 w-9 rounded-full ring-2 ring-primary/10 p-0 overflow-hidden transition-all hover:ring-primary/40 active:scale-90 shadow-md ml-1"
      >
        <Avatar className="h-9 w-9">
          <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "Member"} className="object-cover" />
          <AvatarFallback className="font-black italic uppercase bg-primary/5 text-primary text-[10px]">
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
