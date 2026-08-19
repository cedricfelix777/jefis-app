'use client';

import * as React from "react";
import { 
    EllipsisVertical, 
    Settings, 
    Shield, 
    UserCircle,
    Sun,
    Moon,
    Palette,
    Monitor,
    Languages,
    Zap,
    Globe,
    Loader2,
    LogOut,
    ShieldAlert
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
import { useInteractionStore } from "@/lib/store";

interface MainNavProps {
    gameMode?: boolean;
}

/**
 * @fileOverview Universal Ecosystem Context Menu.
 * Optimized with Spec 33 Alignment for theme and AI pulse.
 */
export function MainNav({ gameMode }: MainNavProps) {
  const router = useRouter();
  const auth = useAuth();
  const { setTheme } = useTheme();
  const { toast } = useToast();
  const { isSupported, isModelLoading, translateText } = useOnDeviceTranslation();
  
  const setIsMenuOpen = useInteractionStore(state => state.setIsMenuOpen);

  const handleLogout = () => {
      auth.signOut();
      router.push('/login');
  };

  const handleLanguageSync = async (langName: string, code: string) => {
      if (!isSupported) {
          toast({ variant: 'destructive', title: "Hardware Node Mismatch", description: "This browser doesn't support on-device AI translation." });
          return;
      }
      
      toast({ 
        title: `Syncing ${langName} Node... 🌿`, 
        description: "Establishing local translation model." 
      });

      try {
          await translateText("Welcome to Jefis Ecosystem", "en", code);
          toast({ title: `${langName} Synced! ✨` });
      } catch (err: any) {
          toast({ variant: 'destructive', title: "Sync Failed" });
      }
  };

  return (
    <DropdownMenu onOpenChange={setIsMenuOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
          <EllipsisVertical className="h-6 w-6" />
          <span className="sr-only">Open system menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-[1.8rem] p-2 shadow-2xl z-[301] border-none bg-card">
        {gameMode ? (
            <>
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Arena Session</DropdownMenuLabel>
                <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/gaming')}>
                    <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600"><LogOut className="h-4 w-4" /></div>
                    <span className="font-bold">Quit Game Arena</span>
                </DropdownMenuItem>
            </>
        ) : (
            <>
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Ecosystem Options</DropdownMenuLabel>
                
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 py-3">
                        <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600">
                            {isModelLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Languages className="h-4 w-4"/>}
                        </div>
                        <span className="font-bold">Language Sync</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                        <DropdownMenuSubContent className="rounded-2xl p-2 shadow-2xl min-w-[200px] border-none">
                            <DropdownMenuItem onClick={() => handleLanguageSync("Swahili", "sw")} className="rounded-xl gap-3">
                                <div className="h-4 w-4 rounded-full bg-green-600 flex items-center justify-center text-white text-[8px] font-black">TZ</div> 
                                <span>Swahili</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleLanguageSync("Spanish", "es")} className="rounded-xl gap-3">
                                <div className="h-4 w-4 rounded-full bg-red-600 flex items-center justify-center text-white text-[8px] font-black">ES</div> 
                                <span>Spanish</span>
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                </DropdownMenuSub>
                
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 py-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><Palette className="h-4 w-4"/></div>
                        <span className="font-bold">Appearance</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                        <DropdownMenuSubContent className="rounded-2xl p-2 shadow-2xl min-w-[160px] border-none">
                            <DropdownMenuItem onClick={() => setTheme("light")} className="rounded-xl gap-3">
                                <Sun className="h-4 w-4" /> Studio Light
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("dark")} className="rounded-xl gap-3">
                                <Moon className="h-4 w-4" /> Vibe Dark
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("system")} className="rounded-xl gap-3">
                                <Monitor className="h-4 w-4" /> Auto Node
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                </DropdownMenuSub>

                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuItem onClick={handleLogout} className="rounded-xl gap-3 py-3 text-destructive font-black uppercase italic tracking-widest">
                    <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center"><LogOut className="h-4 w-4" /></div>
                    <span>Sign Out Node</span>
                </DropdownMenuItem>
            </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
