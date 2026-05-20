
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ToggleRight, 
  Megaphone, 
  Filter, 
  Users, 
  ShieldAlert, 
  Settings,
  ChevronRight,
  LogOut,
  Zap,
  Wrench
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

const navItems = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Feature Toggles', href: '/admin/feature-toggles', icon: ToggleRight },
  { label: 'Announcements', href: '/admin/announcements', icon: Megaphone },
  { label: 'Content Filter', href: '/admin/content-filter', icon: Filter },
  { label: 'User Management', href: '/admin/user-management', icon: Users },
  { label: 'Reports Hub', href: '/admin/reports', icon: ShieldAlert },
  { label: 'Maintenance', href: '/admin/maintenance', icon: Wrench },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 bg-card border-r flex flex-col pt-24 z-20">
      <div className="px-6 mb-8">
        <div className="bg-primary/10 p-4 rounded-2xl flex items-center gap-3 border border-primary/20">
          <Zap className="h-5 w-5 text-primary fill-primary/20" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-primary leading-none">Security Status</span>
            <span className="text-xs font-bold uppercase italic tracking-tighter">Command Center</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center justify-between p-3 rounded-xl transition-all group",
                isActive ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-muted text-muted-foreground"
              )}>
                <div className="flex items-center gap-3">
                  <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-primary/60 group-hover:text-primary")} />
                  <span className="text-sm font-bold uppercase italic tracking-tighter">{item.label}</span>
                </div>
                {isActive && <ChevronRight className="h-4 w-4" />}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t mt-auto">
        <Button variant="ghost" className="w-full justify-start rounded-xl gap-3 text-destructive hover:bg-red-50 hover:text-red-600 h-12 font-black uppercase italic tracking-tighter" asChild>
          <Link href="/">
            <LogOut className="h-5 w-5" />
            Exit Admin
          </Link>
        </Button>
      </div>
    </aside>
  );
}
