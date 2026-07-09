'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { 
    ShieldCheck, 
    Zap, 
    CirclePlus, 
    LayoutGrid, 
    Gamepad2, 
    CalendarCheck2, 
    Wallet, 
    TrendingUp,
    FileText,
    LayoutList,
    ShoppingBag
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SearchForm } from '@/components/search-form';
import { NotificationBell } from '@/components/notification-bell';
import { MainNav } from '@/components/main-nav';
import { BackButton } from './BackButton';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * @fileOverview High-Fidelity Top Bar Controller.
 * Optimized with Intent-based prefetching and integrated Ecosystem Menu.
 * Features exhaustive architectural documentation for the Gaming Arena and Lifestyle Suite.
 */

const TOP_BAR_CONFIG: Record<string, { search: boolean; notifications: boolean; menu: boolean; publish: boolean }> = {
  '/': { search: true, notifications: true, menu: true, publish: true },
  '/reels': { search: false, notifications: true, menu: true, publish: true },
  '/socialize': { search: true, notifications: true, menu: true, publish: true },
  '/publish': { search: false, notifications: true, menu: true, publish: false },
  '/messages': { search: true, notifications: true, menu: true, publish: true },
  '/gaming': { search: true, notifications: true, menu: true, publish: true },
  '/profile': { search: true, notifications: true, menu: true, publish: true },
};

const ROUTE_TITLES: Record<string, string> = {
    '/publish/item': 'Publish Item',
    '/publish/reel': 'Reel Recording',
    '/publish/post': 'Create Post',
    '/publish/phone': 'List Phone',
    '/publish/car': 'List Vehicle',
    '/publish/pc': 'List PC',
    '/publish/gadget': 'List Gadget',
    '/publish/clothes': 'List Clothes',
    '/publish/shoes': 'List Shoes',
    '/publish/appliance': 'List Appliance',
    '/publish/furniture': 'List Furniture',
    '/publish/hardware': 'List Hardware',
    '/publish/service': 'List Service',
    '/publish/construction': 'List Materials',
    '/publish/consulting': 'List Consulting',
    '/publish/decorative': 'List Decorative',
    '/publish/stays-eats': 'Stays & Eats',
    '/publish/event': 'List Event',
    '/publish/story': 'Share Story',
    '/lifestyle/shopping-list': 'Shopping List',
    '/lifestyle/budgeting': 'Budgeting Hub',
    '/lifestyle/scheduler': 'Precision Scheduler',
    '/lifestyle/investment-appraisal': 'Appraisal Engine',
    '/lifestyle/notes': 'Smart Notes',
    '/lifestyle/plans': 'Strategic Plans',
    '/settings': 'App Settings',
    '/security': 'Security Vault',
};

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname.startsWith('/onboarding')) {
    return null;
  }

  const isReels = pathname === '/reels';
  
  const data = useMemo(() => {
    const segments = pathname.split('/');
    const baseRoute = '/' + segments[1];
    const isDynamicRoute = segments.length > 2;
    const isDynamicMessages = baseRoute === '/messages' && isDynamicRoute;
    const isDynamicGaming = baseRoute === '/gaming' && isDynamicRoute && !pathname.includes('multiplayer');
    const isDynamicProfile = baseRoute === '/profile' && isDynamicRoute;
    const isDynamicListing = (baseRoute === '/phones' || baseRoute === '/rental') && isDynamicRoute;

    let cfg = TOP_BAR_CONFIG[pathname] || TOP_BAR_CONFIG[baseRoute] || { search: true, notifications: true, menu: true, publish: true };
    
    if (isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing) {
        cfg = { ...cfg, search: false, notifications: false, menu: true, publish: false };
    }

    const isBackArrowMode = [cfg.search, cfg.notifications, cfg.menu].filter(Boolean).length < 2 || isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing;

    let title = "Jefis";
    if (ROUTE_TITLES[pathname]) title = ROUTE_TITLES[pathname];
    else if (isDynamicMessages) title = "Conversation";
    else if (isDynamicProfile) title = "Member Identity";
    else if (isDynamicListing) title = "Listing Details";
    else if (isDynamicGaming) {
        const gameName = segments[segments.length - 1];
        title = gameName ? gameName.charAt(0).toUpperCase() + gameName.slice(1) : "Gaming";
    }

    return { config: cfg, pageTitle: title, isBackArrowMode, isDynamicGaming };
  }, [pathname]);

  const { config, pageTitle, isBackArrowMode, isDynamicGaming } = data;

  return (
    <header className={cn(
        "fixed top-0 z-[120] w-full border-b transition-all duration-500",
        isReels ? "bg-transparent border-transparent" : "bg-background/95 backdrop-blur-sm shadow-sm"
    )}>
      <div className="container flex h-16 items-center px-4">
        {isBackArrowMode ? (
            <div className="flex w-full items-center justify-between">
                <BackButton className="shrink-0" />
                <h1 className={cn(
                    "font-black italic uppercase tracking-tighter text-lg truncate px-4 flex-1 text-center",
                    isReels ? "text-white drop-shadow-md" : "text-primary"
                )}>
                    {pageTitle}
                </h1>
                <div className="flex items-center gap-1 shrink-0">
                    {config.menu && <MainNav gameMode={isDynamicGaming} />}
                </div>
            </div>
        ) : (
            <>
                <div className="flex flex-1 items-center justify-start min-w-0 gap-4">
                   <Link 
                     href="/" 
                     prefetch={false} 
                     onMouseEnter={() => router.prefetch('/')}
                     className="flex items-center gap-2 shrink-0 group"
                   >
                      <div className="relative h-12 w-12 rounded-[12px] overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
                        <Image 
                          src="/logo.png" 
                          alt="Jefis" 
                          width={48}
                          height={48}
                          priority
                          unoptimized
                          style={{ borderRadius: '10px', objectFit: 'cover' }}
                        />
                      </div>
                      <div className="hidden lg:flex flex-col">
                        <span className={cn(
                            "font-black italic uppercase tracking-tighter leading-none",
                            isReels ? "text-white" : "text-primary"
                        )}>Jefis</span>
                      </div>
                   </Link>
                   
                   <div className={cn(
                       "relative flex-1 max-w-md w-full transition-all duration-500 overflow-hidden",
                       config.search ? "opacity-100 max-w-md" : "opacity-0 max-w-0 pointer-events-none"
                   )}>
                     <SearchForm />
                   </div>
                </div>

                <div className="flex flex-none items-center justify-end gap-1 md:gap-2">
                  <nav className="flex items-center gap-1 md:gap-2">
                    <Button variant="ghost" size="icon" className={cn("rounded-full hidden sm:inline-flex", isReels ? "text-white/60 hover:text-white" : "text-primary/60 hover:text-primary")} asChild title="Security Protocol">
                        <Link href="/security" prefetch={false} onMouseEnter={() => router.prefetch('/security')}>
                            <ShieldCheck className="h-5 w-5" />
                        </Link>
                    </Button>

                    <TooltipProvider>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isReels ? "text-white hover:bg-white/10" : "text-primary hover:bg-primary/5")} title="Ecosystem Suite">
                                <LayoutGrid className="h-5 w-5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72 rounded-[1.5rem] p-2 shadow-2xl">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Ecosystem Hub</DropdownMenuLabel>
                            
                            <Tooltip delayDuration={300}>
                                <TooltipTrigger asChild>
                                    <DropdownMenuItem 
                                        className="rounded-xl gap-3 py-4" 
                                        onClick={() => router.push('/gaming')}
                                        onMouseEnter={() => router.prefetch('/gaming')}
                                    >
                                        <div className="h-9 w-9 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-600 shadow-inner"><Gamepad2 className="h-5 w-5"/></div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm">Games Arena</span>
                                            <span className="text-[7px] font-black text-orange-600 uppercase">Keys: G</span>
                                        </div>
                                    </DropdownMenuItem>
                                </TooltipTrigger>
                                <TooltipContent side="left" className="max-w-[240px] rounded-xl font-bold text-[9px] uppercase bg-indigo-950 text-white border-none shadow-2xl p-3 italic">
                                    Tactical Solo & Multiplayer Arena. Primary: GamingZoneHub (Adaptive Lobby). Features: 30-level Campaigns, Battle Comms (RTDB), Global Leaderboards. Mechanisms: Deterministic Local Compute (0ms Solo lag), RTDB Sync (&lt;20ms Multi-seat), audioManager (Sensory feedback). Icons: Gamepad2, Trophy, Brain, Zap.
                                </TooltipContent>
                            </Tooltip>

                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Lifestyle Tools</DropdownMenuLabel>
                            
                            <ToolMenuItem 
                                label="Scheduler" 
                                icon={<CalendarCheck2 className="h-4 w-4"/>} 
                                color="bg-blue-500/10 text-blue-600" 
                                onClick={() => router.push('/lifestyle/scheduler')}
                                desc="Timeline & Task Node. Features Lead-Time Alarms & Life-Sync bridges to notes. Components: Calendar, TaskCard. Icons: Bell, Clock."
                            />
                            <ToolMenuItem 
                                label="Shopping List" 
                                icon={<ShoppingBag className="h-4 w-4"/>} 
                                color="bg-pink-500/10 text-pink-600" 
                                onClick={() => router.push('/lifestyle/shopping-list')}
                                desc="Procurement Node. Strategic Baskets with Savings logic & Social Sharing protocols. Components: BasketSelector, ItemGrid. Icons: ShoppingBag, Coin."
                            />
                            <ToolMenuItem 
                                label="Budgeting" 
                                icon={<Wallet className="h-4 w-4"/>} 
                                color="bg-green-500/10 text-green-600" 
                                onClick={() => router.push('/lifestyle/budgeting')}
                                desc="High-Precision Ledger. Multi-Currency tracking (TZS/USD) & Recharts analytics. Components: LedgerTable, BudgetAnalytics. Icons: Wallet, TrendingUp."
                            />
                            <ToolMenuItem 
                                label="Appraisal Engine" 
                                icon={<TrendingUp className="h-4 w-4"/>} 
                                color="bg-emerald-500/10 text-emerald-600" 
                                onClick={() => router.push('/lifestyle/investment-appraisal')}
                                desc="Investment Auditor. Deterministic NPV/IRR/PI math logic for verified decisions. Components: InvestmentCalculator, HistoryArchive. Icons: TrendingUp, Shield."
                            />
                            <ToolMenuItem 
                                label="Smart Notes" 
                                icon={<FileText className="h-4 w-4"/>} 
                                color="bg-purple-500/10 text-purple-600" 
                                onClick={() => router.push('/lifestyle/notes')}
                                desc="Idea Vault. Folder-based encrypted archival & Life-Sync auto-drafting from tasks. Components: FolderList, NoteEditor. Icons: BookOpen, FileText."
                            />
                            <ToolMenuItem 
                                label="Strategic Plans" 
                                icon={<LayoutList className="h-4 w-4"/>} 
                                color="bg-primary/10 text-primary" 
                                onClick={() => router.push('/lifestyle/plans')}
                                desc="Vision Management. Tactical subdivisions, Progress bars & Performance Audit flow. Components: PlanCard, StrategyChecklist. Icons: LayoutList, Target."
                            />
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TooltipProvider>

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden flex items-center gap-1",
                        config.publish ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isReels ? "text-white hover:bg-white/10" : "text-primary hover:bg-primary/5")} asChild title="Publish Node">
                            <Link href="/publish" prefetch={false} onMouseEnter={() => router.prefetch('/publish')}>
                                <CirclePlus className="h-6 w-6" />
                            </Link>
                        </Button>
                    </div>

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden",
                        config.notifications ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <NotificationBell />
                    </div>

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden",
                        config.menu ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <MainNav gameMode={isDynamicGaming} />
                    </div>
                  </nav>
                </div>
            </>
        )}
      </div>
    </header>
  );
}

function ToolMenuItem({ label, icon, color, onClick, desc }: { label: string, icon: React.ReactNode, color: string, onClick: () => void, desc: string }) {
    return (
        <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
                <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={onClick}>
                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shadow-inner", color)}>{icon}</div>
                    <span className="font-bold text-sm">{label}</span>
                </DropdownMenuItem>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-[200px] rounded-xl font-bold text-[8px] uppercase bg-indigo-950 text-white border-none shadow-2xl p-2 italic text-center">
                {desc}
            </TooltipContent>
        </Tooltip>
    );
}
