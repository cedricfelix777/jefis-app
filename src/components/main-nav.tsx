'use client';

import * as React from "react";
import Link from "next/link";
import { 
    EllipsisVertical, 
    Bookmark, 
    Shield, 
    UserCircle, 
    Settings, 
    ShieldAlert, 
    Pause, 
    XCircle,
    Home,
    MessagesSquare,
    LogOut,
    Sun,
    Moon,
    Palette,
    Monitor
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useAuth } from "@/firebase";
import { useTheme } from "next-themes";

interface MainNavProps {
    gameMode?: boolean;
}

/**
 * @fileOverview Universal Ecosystem Menu.
 * Features a restricted Tactical Protocol mode for active gaming sessions.
 * Integrated Appearance (Theme) controls directly into the primary menu.
 */
export function MainNav({ gameMode }: MainNavProps) {
  const router = useRouter();
  const auth = useAuth();
  const { setTheme } = useTheme();

  const handleLogout = () => {
      auth.signOut();
      router.push('/');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
          <EllipsisVertical className="h-6 w-6" />
          <span className="sr-only">Open main menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-[1.5rem] p-2 shadow-2xl">
        {gameMode ? (
            <>
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Game Protocol</DropdownMenuLabel>
                <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => {}}>
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><Pause className="h-4 w-4" /></div>
                    <span className="font-bold">Pause Session</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl gap-3 py-3 text-destructive" onClick={() => router.push('/gaming')}>
                    <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center"><XCircle className="h-4 w-4" /></div>
                    <span className="font-bold">Quit Game</span>
                </DropdownMenuItem>
            </>
        ) : (
            <>
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Navigation Hub</DropdownMenuLabel>
                <DropdownMenuItem asChild className="rounded-xl py-3">
                    <Link href="/feeds" className="gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center"><Home className="h-4 w-4"/></div>
                        <span className="font-bold">Ecosystem Feed</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-xl py-3">
                    <Link href="/saved" className="gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center"><Bookmark className="h-4 w-4"/></div>
                        <span className="font-bold">Saved Archives</span>
                    </Link>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 py-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><Palette className="h-4 w-4"/></div>
                        <span className="font-bold">Appearance</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                        <DropdownMenuSubContent className="rounded-2xl p-2 shadow-2xl min-w-[160px]">
                            <DropdownMenuItem onClick={() => setTheme("light")} className="rounded-xl gap-3">
                                <Sun className="h-4 w-4" /> Light Mode
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("dark")} className="rounded-xl gap-3">
                                <Moon className="h-4 w-4" /> Dark Mode
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("blue")} className="rounded-xl gap-3">
                                <div className="h-4 w-4 rounded-full bg-blue-600" /> Deep Blue
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("system")} className="rounded-xl gap-3">
                                <Monitor className="h-4 w-4" /> System
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                </DropdownMenuSub>

                <DropdownMenuItem asChild className="rounded-xl py-3 bg-red-50/50 text-red-600 mt-1">
                    <Link href="/admin" className="gap-3">
                        <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center"><ShieldAlert className="h-4 w-4"/></div>
                        <span className="font-black italic uppercase tracking-tighter">Admin Center</span>
                    </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuItem asChild className="rounded-xl py-3">
                    <Link href="/settings" className="gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center"><Settings className="h-4 w-4"/></div>
                        <span className="font-bold">Configuration</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-xl py-3">
                    <Link href="/settings/privacy" className="gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center"><Shield className="h-4 w-4"/></div>
                        <span className="font-bold">Privacy Center</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-xl py-3">
                    <Link href="/profile/edit" className="gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center"><UserCircle className="h-4 w-4"/></div>
                        <span className="font-bold">Edit My Vibe</span>
                    </Link>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuItem onClick={handleLogout} className="rounded-xl gap-3 py-3 text-destructive font-black uppercase italic tracking-widest">
                    <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center"><LogOut className="h-4 w-4" /></div>
                    <span>Sign Out</span>
                </DropdownMenuItem>
            </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}