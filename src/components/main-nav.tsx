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
    Monitor,
    Languages,
    Zap,
    Globe,
    Loader2,
    Info,
    ShieldCheck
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
import { useOnDeviceTranslation } from "@/hooks/use-on-device-translation";
import { useToast } from "@/hooks/use-toast";

interface MainNavProps {
    gameMode?: boolean;
}

/**
 * @fileOverview Universal Ecosystem Menu.
 * Integrated Appearance (Theme) and Free On-Device Translation.
 * Hardened to ensure zero feature charges and non-destructive execution.
 */
export function MainNav({ gameMode }: MainNavProps) {
  const router = useRouter();
  const auth = useAuth();
  const { setTheme } = useTheme();
  const { toast } = useToast();
  const { isSupported, isModelLoading, translateText } = useOnDeviceTranslation();

  const handleLogout = () => {
      auth.signOut();
      router.push('/');
  };

  const handleLanguageSync = async (langName: string, code: string) => {
      if (!isSupported) {
          toast({ variant: 'destructive', title: "Hardware Node Mismatch", description: "This browser doesn't support on-device AI translation." });
          return;
      }
      
      toast({ 
        title: `Syncing ${langName} Node... 🌿`, 
        description: "Establishing local translation model. Please wait." 
      });

      try {
          // Verify model logic: We translate a signature string to trigger the download/sync
          // This uses the browser's local resources and is 100% free.
          await translateText("Welcome to Jefis Ecosystem", "en", code);
          toast({ title: `${langName} Synced! ✨`, description: "Offline translation is now active for your session." });
      } catch (err: any) {
          toast({ variant: 'destructive', title: "Sync Failed", description: err.message });
      }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
          <EllipsisVertical className="h-6 w-6" />
          <span className="sr-only">Open main menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-[1.5rem] p-2 shadow-2xl">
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

                {/* Free On-Device AI Translation Node */}
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 py-3">
                        <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600">
                            {isModelLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Languages className="h-4 w-4"/>}
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold leading-none">Translate System</span>
                            <span className="text-[7px] font-black text-green-600 uppercase mt-0.5">Free AI Node</span>
                        </div>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                        <DropdownMenuSubContent className="rounded-2xl p-2 shadow-2xl min-w-[200px]">
                            <DropdownMenuLabel className="text-[9px] font-black uppercase text-muted-foreground ml-1 mb-1">On-Device AI Models</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleLanguageSync("Swahili", "sw")} className="rounded-xl gap-3">
                                <div className="h-4 w-4 rounded-full bg-green-600 flex items-center justify-center text-white text-[8px] font-black">TZ</div> 
                                <span>Swahili (Kiswahili)</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleLanguageSync("Spanish", "es")} className="rounded-xl gap-3">
                                <div className="h-4 w-4 rounded-full bg-red-600 flex items-center justify-center text-white text-[8px] font-black">ES</div> 
                                <span>Spanish (Español)</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {}} className="rounded-xl gap-3 opacity-40">
                                <Globe className="h-4 w-4" /> 
                                <span>English (Current)</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <div className="p-3 bg-muted/30 rounded-xl">
                                <div className="flex items-center gap-2 text-primary">
                                    <Zap className="h-3 w-3 fill-current"/>
                                    <span className="text-[8px] font-black uppercase tracking-widest leading-none">Status: {isSupported ? 'Ready' : 'Incompatible'}</span>
                                </div>
                                <p className="text-[7px] text-muted-foreground mt-1 font-medium italic">
                                    "100% Free, Secure Offline Translation. No data charges or API limits."
                                </p>
                            </div>
                        </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                </DropdownMenuSub>
                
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
