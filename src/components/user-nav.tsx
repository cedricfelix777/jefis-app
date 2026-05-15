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
import { useAuth, useUser } from "@/firebase";
import { Settings, ShieldAlert, User, LogOut, PlusCircle } from "lucide-react";

export function UserNav() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  const handleLogout = () => {
    auth.signOut();
  };

  if (isUserLoading) {
    return <div className="w-28 h-9 rounded-full bg-muted animate-pulse" />;
  }

  if (!user) {
    return (
        <Button asChild className="rounded-full px-6 font-bold">
          <Link href="/login">Sign In</Link>
        </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-primary/10">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ""} />
            <AvatarFallback className="font-black italic uppercase">{user.displayName?.charAt(0) || user.email?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 rounded-[2rem] p-2 shadow-2xl" align="end" forceMount>
        <DropdownMenuLabel className="font-normal p-4">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-black italic uppercase tracking-tighter">{user.displayName || 'Jefis Member'}</p>
            <p className="text-[10px] font-mono leading-none text-muted-foreground truncate">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup className="p-1">
          <DropdownMenuItem asChild className="rounded-xl gap-3">
            <Link href="/publish"><PlusCircle className="h-4 w-4 text-primary" /> Publish Item</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl gap-3">
            <Link href={`/profile/${user.uid}`}><User className="h-4 w-4 text-primary" /> My Identity</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl gap-3">
            <Link href="/settings"><Settings className="h-4 w-4 text-primary" /> App Settings</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuGroup className="p-1">
          <DropdownMenuItem asChild className="rounded-xl gap-3 text-red-600 bg-red-50/50">
            <Link href="/admin"><ShieldAlert className="h-4 w-4" /> Command Center</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleLogout} className="rounded-xl gap-3 text-destructive font-bold p-3">
          <LogOut className="h-4 w-4" /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
