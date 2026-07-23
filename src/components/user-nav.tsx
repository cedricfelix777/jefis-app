"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth, useUser, useDoc, useMemoFirebase, useFirebase } from "@/firebase";
import { Settings, ShieldAlert, User, LogOut, PlusCircle, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { doc } from 'firebase/firestore';

/**
 * @fileOverview High-Fidelity Profile Tab Node.
 * Manages the transition between "Sign In" gateway and the "Member Identity" node.
 * UPDATED: Switched align to "start" for left-side placement in TopBar.
 */
export function UserNav() {
  const { user, isUserLoading } = useUser();
  const firebase = useFirebase();
  const auth = useAuth();

  const firestore = firebase?.firestore;

  // Real-time Role Sync: Determines if the Admin Command Center should be visible
  const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: userData } = useDoc<any>(userRef);
  const isAdmin = userData?.role === 'admin';

  const handleLogout = () => {
    if (auth) auth.signOut();
  };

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

  // Stage 3: Member Identity (Logged In)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full ring-2 ring-primary/10 p-0 overflow-hidden transition-all hover:ring-primary/40 active:scale-90 shadow-md ml-1">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "Member"} className="object-cover" />
            <AvatarFallback className="font-black italic uppercase bg-primary/5 text-primary text-[10px]">
              {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 rounded-[2rem] p-2 shadow-2xl border-none bg-card z-[300] animate-in slide-in-from-top-2" align="start" forceMount>
        <DropdownMenuLabel className="font-normal p-4">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center gap-2">
                <p className="text-sm font-black italic uppercase tracking-tighter truncate max-w-[140px]">{user.displayName || 'Jefis Member'}</p>
                <ShieldCheck className="h-3.5 w-3.5 text-primary opacity-60" />
            </div>
            <p className="text-[10px] font-mono leading-none text-muted-foreground truncate opacity-60">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-muted/50" />
        
        <DropdownMenuGroup className="p-1">
          <DropdownMenuItem asChild className="rounded-xl gap-3 py-3 cursor-pointer group">
            <Link href="/publish" className="flex items-center w-full">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <PlusCircle className="h-4 w-4" />
                </div>
                <span className="font-bold">Publish Portal</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl gap-3 py-3 cursor-pointer group">
            <Link href={`/profile/${user.uid}`} className="flex items-center w-full">
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <User className="h-4 w-4" />
                </div>
                <span className="font-bold">My Identity</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl gap-3 py-3 cursor-pointer group">
            <Link href="/settings" className="flex items-center w-full">
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Settings className="h-4 w-4" />
                </div>
                <span className="font-bold">Dashboard Config</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        {isAdmin && (
            <>
                <DropdownMenuSeparator className="bg-muted/50" />
                <DropdownMenuGroup className="p-1">
                    <DropdownMenuItem asChild className="rounded-xl gap-3 py-3 text-red-600 bg-red-50/50 cursor-pointer group">
                        <Link href="/admin" className="flex items-center w-full">
                            <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors">
                                <ShieldAlert className="h-4 w-4" />
                            </div>
                            <span className="font-black italic uppercase tracking-tighter">Command Center</span>
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </>
        )}
        
        <DropdownMenuSeparator className="bg-muted/50" />
        
        <DropdownMenuItem onClick={handleLogout} className="rounded-xl gap-3 py-3 text-destructive font-black uppercase italic tracking-widest cursor-pointer group">
          <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center group-hover:bg-destructive group-hover:text-white transition-colors">
            <LogOut className="h-4 w-4" />
          </div>
          <span>Execute Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
