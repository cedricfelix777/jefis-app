"use client";

import { useUser, useAuth } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Home, Users, PlusCircle, User as UserIcon, MessagesSquare, Video, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function BottomNav() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const pathname = usePathname();

  const handleLogout = () => auth.signOut();

  const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/reels', icon: Video, label: 'Reels' },
    { href: '/publish', icon: PlusCircle, label: 'Publish', isCenter: true },
    { href: '/socialize', icon: Users, label: 'Socialize' },
    { href: '/messages', icon: MessagesSquare, label: 'Messages' },
  ];

  return (
    <footer id="bottom-nav-bar" className="fixed bottom-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
      <div className="container flex h-16 items-center justify-around">
        {navItems.map((item) => {
          if (item.isCenter) {
            return (
              <Link id="publish-button" href={item.href} key={item.href} className="-mt-10 relative z-[110]">
                <div className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition-transform hover:scale-110 active:scale-95',
                  pathname === item.href && 'ring-4 ring-primary/20'
                )}>
                  <item.icon className="h-8 w-8" />
                  <span className="sr-only">{item.label}</span>
                </div>
              </Link>
            );
          }
          return (
            <Link href={item.href} key={item.href}>
              <div className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors hover:text-primary',
                pathname === item.href ? 'text-primary' : 'text-muted-foreground'
              )}>
                <item.icon className="h-6 w-6" />
                <span className="text-[10px] font-black uppercase tracking-tighter">{item.label}</span>
              </div>
            </Link>
          );
        })}

        {isUserLoading ? (
          <div className="h-6 w-6 rounded-full bg-muted animate-pulse" />
        ) : !user ? (
          <Link href="/login">
            <div className={cn(
              'flex flex-col items-center justify-center gap-1 transition-colors hover:text-primary',
              pathname === '/login' ? 'text-primary' : 'text-muted-foreground'
            )}>
              <UserIcon className="h-6 w-6" />
              <span className="text-[10px] font-black uppercase tracking-tighter">Profile</span>
            </div>
          </Link>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors hover:text-primary',
                 pathname.startsWith('/profile') ? 'text-primary' : 'text-muted-foreground'
                )}>
                <Avatar className="h-6 w-6 border">
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback>{user.displayName?.charAt(0) || <UserIcon className="h-4 w-4" />}</AvatarFallback>
                </Avatar>
                <span className="text-[10px] font-black uppercase tracking-tighter">Account</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-2xl" align="end" forceMount>
              <DropdownMenuLabel className="font-black italic uppercase tracking-tighter">Jefis Member</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                 <DropdownMenuItem asChild><Link href={`/profile/${user.uid}`}>My Identity</Link></DropdownMenuItem>
                 <DropdownMenuItem asChild><Link href="/settings">Dashboard Settings</Link></DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-500 font-bold">Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </footer>
  );
}
