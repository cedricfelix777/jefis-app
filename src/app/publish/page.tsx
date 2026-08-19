'use client';

import React, { useState } from 'react';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { 
  Smartphone, 
  Car, 
  Monitor, 
  Headphones, 
  Shirt, 
  Footprints, 
  Tv, 
  Sofa, 
  Hammer, 
  Wrench, 
  HardHat, 
  Palette, 
  Utensils, 
  Briefcase, 
  Star,
  ChevronRight,
  PlusCircle,
  Video,
  MessageSquare,
  BookOpen,
  Zap,
  ShoppingBag,
  ShieldCheck,
  Gavel,
  ArrowLeft
} from 'lucide-react';
import { Link } from '@/navigation';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { CreateAuctionSheet } from '@/components/marketplace/CreateAuctionSheet';
import { JobPostingModule } from '@/components/jobs/JobPostingModule';
import { audioManager } from '@/lib/audio-manager';

const categories = [
  {
    group: "Electronics & Motors",
    items: [
      { name: "Phones", href: "/publish/phone", icon: Smartphone, color: "text-blue-500", bg: "bg-blue-500/5" },
      { name: "Cars & Motors", href: "/publish/car", icon: Car, color: "text-red-500", bg: "bg-red-500/5" },
      { name: "PC & Laptops", href: "/publish/pc", icon: Monitor, color: "text-indigo-500", bg: "bg-indigo-500/5" },
      { name: "Gadgets", href: "/publish/gadget", icon: Headphones, color: "text-purple-500", bg: "bg-purple-500/5" },
    ]
  },
  {
    group: "Fashion & Home",
    items: [
      { name: "Clothes", href: "/publish/clothes", icon: Shirt, color: "text-pink-500", bg: "bg-pink-500/5" },
      { name: "Shoes", href: "/publish/shoes", icon: Footprints, color: "text-amber-600", bg: "bg-amber-600/5" },
      { name: "Appliances", href: "/publish/appliance", icon: Tv, color: "text-cyan-500", bg: "bg-cyan-500/5" },
      { name: "Furniture", href: "/publish/furniture", icon: Sofa, color: "text-orange-500", bg: "bg-orange-500/5" },
    ]
  },
  {
    group: "Trade & Services",
    items: [
      { name: "Hardware", href: "/publish/hardware", icon: Hammer, color: "text-slate-600", bg: "bg-slate-600/5" },
      { name: "Services", href: "/publish/service", icon: Wrench, color: "text-green-600", bg: "bg-green-600/5" },
      { name: "Construction", href: "/publish/construction", icon: HardHat, color: "text-yellow-600", bg: "bg-yellow-600/5" },
      { name: "Consulting", href: "/publish/consulting", icon: Briefcase, color: "text-emerald-700", bg: "bg-emerald-700/5" },
    ]
  },
  {
    group: "Life & Events",
    items: [
      { name: "Decoratives", href: "/publish/decorative", icon: Palette, color: "text-rose-500", bg: "bg-rose-500/5" },
      { name: "Stays & Eats", href: "/publish/stays-eats", icon: Utensils, color: "text-primary", bg: "bg-primary/5" },
      { name: "Events", href: "/publish/event", icon: Star, color: "text-amber-500", bg: "bg-amber-500/5" },
    ]
  }
];

export default function PublishPage() {
  const router = useRouter();
  const [isAuctionOpen, setIsAuctionOpen] = useState(false);
  const [isJobBoardOpen, setIsJobBoardOpen] = useState(false);

  return (
    <div className="container max-w-5xl mx-auto py-12 px-4 pb-32 space-y-16 animate-in fade-in duration-700">
      <header className="flex flex-col items-center text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-2">
          <PlusCircle className="h-8 w-8" />
        </div>
        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary leading-none">Creation Portal</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-medium italic">
          "Establish immersive moments or permanent business nodes."
        </p>
      </header>

      {/* STRATEGIC ACTION GRID: 2x2 High-Visibility Action Nodes */}
      <section className="space-y-8">
        <div className="flex items-center gap-3 px-2">
            <Zap className="h-5 w-5 text-primary animate-pulse" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Strategic Action Nodes</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ActionCard 
                href="/publish/item" 
                icon={<ShoppingBag />} 
                title="Create Market Listing" 
                desc="Establish a new commerce node." 
                color="bg-primary" 
            />
            <ActionCard 
                href="/publish/post" 
                icon={<Video />} 
                title="Post Social / Reel" 
                desc="Broadcast to global discovery." 
                color="bg-zinc-800" 
            />
            <ActionCard 
                onClick={() => { audioManager.playSFX('click'); setIsAuctionOpen(true); }}
                icon={<Gavel />} 
                title="Host Live Auction" 
                desc="High-velocity video bidding." 
                color="bg-orange-600" 
            />
            <ActionCard 
                onClick={() => { audioManager.playSFX('click'); setIsJobBoardOpen(true); }}
                icon={<Briefcase />} 
                title="Post a Job Vacancy" 
                desc="Recruit professional talent." 
                color="bg-indigo-600" 
            />
        </div>
      </section>

      {/* Marketplace Hub: Category Listings */}
      <section className="space-y-8 relative">
        <div className="absolute -inset-4 bg-primary/5 rounded-[4rem] border-4 border-dashed border-primary/10 -z-10" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-4 pt-4">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                    <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Category Catalog</h2>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1 opacity-60">Specific Industry Entry Nodes</p>
                </div>
            </div>
            <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md px-4 py-2 rounded-full border border-primary/20 shadow-sm">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest text-primary">Standard Compliant</span>
            </div>
        </div>

        <div className="grid gap-12 p-4">
            {categories.map((group, idx) => (
            <div key={idx} className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/60 ml-2">
                {group.group}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {group.items.map((item) => (
                    <Link href={item.href} key={item.name} className="group">
                    <Card className="h-full border-none shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-card overflow-hidden active:scale-95">
                        <CardHeader className="p-6">
                        <div className={cn("w-12 h-12 rounded-[1.2rem] flex items-center justify-center mb-4 transition-transform group-hover:rotate-12", item.bg, item.color)}>
                            <item.icon className="h-6 w-6" />
                        </div>
                        <CardTitle className="text-xl font-bold flex items-center justify-between italic uppercase tracking-tighter">
                            {item.name}
                            <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 text-primary" />
                        </CardTitle>
                        <CardDescription className="text-[10px] mt-1 font-medium opacity-60">Deploy to {item.name} node.</CardDescription>
                        </CardHeader>
                    </Card>
                    </Link>
                ))}
                </div>
            </div>
            ))}
        </div>

        <footer className="px-6 pb-6 text-center">
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground opacity-20 italic">"Items published here are indexed for Global Discovery across the Marketplace."</p>
        </footer>
      </section>

      {/* MODAL NODES */}
      <CreateAuctionSheet isOpen={isAuctionOpen} onOpenChange={setIsAuctionOpen} />
      <JobPostingModule isOpen={isJobBoardOpen} onClose={() => setIsJobBoardOpen(false)} />
    </div>
  );
}

function ActionCard({ href, onClick, icon, title, desc, color }: any) {
    const cardContent = (
        <Card className="h-full border-none shadow-xl hover:shadow-2xl transition-all duration-300 rounded-[3rem] bg-card overflow-hidden group cursor-pointer active:scale-95">
            <CardHeader className="p-8">
                <div className={cn("w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-6 text-white shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3", color)}>
                    {React.cloneElement(icon, { className: "h-8 w-8" })}
                </div>
                <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none">{title}</CardTitle>
                <CardDescription className="text-[10px] font-bold mt-2 leading-relaxed uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity italic">"{desc}"</CardDescription>
            </CardHeader>
        </Card>
    );

    if (href) {
        return <Link href={href} className="block">{cardContent}</Link>;
    }

    return (
        <div onClick={onClick} className="block h-full">
            {cardContent}
        </div>
    );
}
