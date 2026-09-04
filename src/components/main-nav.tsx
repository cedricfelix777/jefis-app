'use client';

import * as React from "react";
import { 
    EllipsisVertical, 
    Settings, 
    Shield, 
    LayoutGrid,
    Bookmark,
    Languages,
    Palette,
    Zap,
    ChevronRight,
    Sparkles
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useInteractionStore } from "@/lib/store";
import { audioManager } from "@/lib/audio-manager";

/**
 * @fileOverview Ecosystem Command Center.
 * Host for Global options: Feed, Saved, Translation, Theme, and Privacy.
 * All items are verified to route correctly within the Jefis coordinate map.
 */
export function MainNav() {
  const router = useRouter();
  const setIsMenuOpen = useInteractionStore(state => state.setIsMenuOpen);

  const handleAction = (href: string) => {
      audioManager.playSFX('click');
      setIsMenuOpen(false);
      router.push(href);
  };

  return (
    <DropdownMenu onOpenChange={setIsMenuOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
          <EllipsisVertical className="h-6 w-6" />
          <span className="sr-only">Open command center</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[301] border-none bg-card">
        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2 mb-2">Command Center</DropdownMenuLabel>
        
        <div className="grid gap-1">
            <OptionItem 
                icon={<LayoutGrid className="h-5 w-5" />} 
                label="Ecosystem Feed" 
                desc="Unified system announcements"
                onClick={() => handleAction('/feeds')} 
            />
            <OptionItem 
                icon={<Bookmark className="h-5 w-5" />} 
                label="Saved Archives" 
                desc="Access bookmarked items"
                onClick={() => handleAction('/saved')} 
            />
            <OptionItem 
                icon={<Languages className="h-5 w-5" />} 
                label="Translation Mirror" 
                desc="Instant neural language sync"
                onClick={() => handleAction('/translate')} 
            />
            <OptionItem 
                icon={<Palette className="h-5 w-5" />} 
                label="Appearance" 
                desc="Theme engine & vibe control"
                onClick={() => handleAction('/settings')} 
            />
            
            <DropdownMenuSeparator className="my-2 opacity-5" />
            
            <OptionItem 
                icon={<Settings className="h-5 w-5" />} 
                label="App Configuration" 
                desc="Global system settings"
                onClick={() => handleAction('/settings')} 
            />
            <OptionItem 
                icon={<Shield className="h-5 w-5" />} 
                label="Privacy Protocol" 
                desc="Visibility & security nodes"
                onClick={() => handleAction('/settings/privacy')} 
            />
            
            <div 
              className="mt-4 p-4 rounded-2xl bg-primary text-white relative overflow-hidden group cursor-pointer active:scale-95 transition-all shadow-lg shadow-primary/20" 
              onClick={() => handleAction('/feeds')}
            >
                <div className="absolute top-0 right-0 p-3 opacity-20 rotate-12 group-hover:rotate-45 transition-transform"><Zap className="h-10 w-10" /></div>
                <div className="relative z-10 flex items-center gap-3">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                    <span className="font-black italic uppercase tracking-tighter text-sm">Update v2.5 Pulse</span>
                </div>
            </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function OptionItem({ icon, label, desc, onClick, className }: any) {
    return (
        <DropdownMenuItem 
          className={cn("rounded-2xl gap-4 py-3.5 cursor-pointer focus:bg-muted transition-all active:scale-[0.98]", className)} 
          onClick={(e) => { e.preventDefault(); onClick(); }}
        >
            <div className="h-10 w-10 rounded-xl bg-muted/40 flex items-center justify-center text-primary shadow-inner shrink-0 transition-transform group-hover:scale-110">{icon}</div>
            <div className="flex-1 min-w-0">
                <p className="font-black italic uppercase tracking-tighter text-sm leading-none">{label}</p>
                <p className="text-[10px] font-bold uppercase opacity-40 mt-1 truncate">{desc}</p>
            </div>
            <ChevronRight className="h-3 w-3 opacity-10" />
        </DropdownMenuItem>
    );
}