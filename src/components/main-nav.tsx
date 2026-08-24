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
    ShieldAlert,
    Globe,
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
 * @fileOverview High-Fidelity Ecosystem Command Center.
 * Host for: Appearance, Language, Feed, Archives, Translation, and Settings.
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
          <span className="sr-only">Open system menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[301] border-none bg-card">
        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2 mb-2">Command Center</DropdownMenuLabel>
        
        <div className="grid gap-1">
            <OptionItem 
                icon={<LayoutGrid className="h-5 w-5" />} 
                label="Ecosystem Feed" 
                desc="Unified system pulses"
                onClick={() => handleAction('/feeds')} 
            />
            <OptionItem 
                icon={<Bookmark className="h-5 w-5" />} 
                label="Saved Archives" 
                desc="Bookmarked listings"
                onClick={() => handleAction('/saved')} 
            />
            <OptionItem 
                icon={<Languages className="h-5 w-5" />} 
                label="Translation Mirror" 
                desc="Neural language sync"
                onClick={() => handleAction('/translate')} 
            />
            <OptionItem 
                icon={<Palette className="h-5 w-5" />} 
                label="Appearance" 
                desc="Theme engine & vibe"
                onClick={() => handleAction('/settings')} 
            />
            
            <DropdownMenuSeparator className="my-2" />
            
            <OptionItem 
                icon={<Settings className="h-5 w-5" />} 
                label="App Settings" 
                desc="Global configurations"
                onClick={() => handleAction('/settings')} 
            />
            <OptionItem 
                icon={<Shield className="h-5 w-5" />} 
                label="Privacy Center" 
                desc="Visibility & data nodes"
                onClick={() => handleAction('/settings/privacy')} 
            />
            
            <div className="mt-4 p-4 rounded-2xl bg-primary text-white relative overflow-hidden group cursor-pointer active:scale-95 transition-all" onClick={() => handleAction('/feeds')}>
                <div className="absolute top-0 right-0 p-3 opacity-20 rotate-12"><Zap className="h-10 w-10" /></div>
                <div className="relative z-10 flex items-center gap-3">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                    <span className="font-black italic uppercase tracking-tighter text-sm">System Update v2.5</span>
                </div>
            </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function OptionItem({ icon, label, desc, onClick, className }: any) {
    return (
        <DropdownMenuItem className={cn("rounded-2xl gap-4 py-4 cursor-pointer focus:bg-muted", className)} onClick={onClick}>
            <div className="h-10 w-10 rounded-xl bg-muted/40 flex items-center justify-center text-primary shadow-inner shrink-0">{icon}</div>
            <div className="flex-1 min-w-0">
                <p className="font-black italic uppercase tracking-tighter text-sm leading-none">{label}</p>
                <p className="text-[10px] font-bold uppercase opacity-40 mt-1 truncate">{desc}</p>
            </div>
            <ChevronRight className="h-3 w-3 opacity-10" />
        </DropdownMenuItem>
    );
}