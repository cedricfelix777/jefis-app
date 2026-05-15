'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  Zap
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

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
  return (
    <div className="container max-w-5xl mx-auto py-12 px-4 pb-24 space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-2">
          <PlusCircle className="h-8 w-8" />
        </div>
        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Publish Channel</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Share products, services, or immersive moments with the community.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <Link href="/publish/story" className="group">
            <Card className="h-full border-2 border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all rounded-[2rem] overflow-hidden shadow-lg">
                <CardHeader className="p-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-primary text-white shadow-xl group-hover:scale-110 transition-transform">
                        <BookOpen className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Post a Story 📖</CardTitle>
                    <CardDescription className="text-sm font-medium mt-2 leading-relaxed">Ephemeral 24-hour visual moments.</CardDescription>
                </CardHeader>
            </Card>
         </Link>
         <Link href="/publish/reel" className="group">
            <Card className="h-full border-2 border-dashed border-muted hover:bg-muted/50 transition-all rounded-[2rem] overflow-hidden">
                <CardHeader className="p-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-zinc-800 text-white shadow-xl group-hover:scale-110 transition-transform">
                        <Video className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Share a Reel 🎬</CardTitle>
                    <CardDescription className="text-sm font-medium mt-2 leading-relaxed">Upload short vertical videos for engagement.</CardDescription>
                </CardHeader>
            </Card>
         </Link>
         <Link href="/publish/post" className="group">
            <Card className="h-full border-2 border-dashed border-indigo-200 hover:bg-indigo-50/50 transition-all rounded-[2rem] overflow-hidden">
                <CardHeader className="p-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-indigo-600 text-white shadow-xl group-hover:scale-110 transition-transform">
                        <Zap className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Social Post</CardTitle>
                    <CardDescription className="text-sm font-medium mt-2 leading-relaxed">Share text updates or single photos.</CardDescription>
                </CardHeader>
            </Card>
         </Link>
         <Link href="/chatrooms?action=create" className="group">
            <Card className="h-full border-2 border-dashed border-green-200 hover:bg-green-50/50 transition-all rounded-[2rem] overflow-hidden">
                <CardHeader className="p-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-green-600 text-white shadow-xl group-hover:scale-110 transition-transform">
                        <MessageSquare className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Discussion 💬</CardTitle>
                    <CardDescription className="text-sm font-medium mt-2 leading-relaxed">Join or create 72-hour community topics.</CardDescription>
                </CardHeader>
            </Card>
         </Link>
      </div>

      <div className="grid gap-12 pt-8">
        {categories.map((group, idx) => (
          <div key={idx} className="space-y-6">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground ml-2 border-l-4 border-primary pl-3">
              {group.group}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {group.items.map((item) => (
                <Link href={item.href} key={item.name} className="group">
                  <Card className="h-full border-none shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-card overflow-hidden">
                    <CardHeader className="p-6">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", item.bg, item.color)}>
                        <item.icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl font-bold flex items-center justify-between">
                        {item.name}
                        <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">Marketplace listing for {item.name.toLowerCase()}.</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}