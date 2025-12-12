
'use client';

import { useUser } from '@/firebase';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Home, Bot, PlusCircle, User as UserIcon, MessagesSquare, Video } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import { useLanguage } from '@/context/language-context';

export function BottomNav() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const pathname = usePathname();
  const { t } = useLanguage();

  const handleLogout = () => {
    auth.signOut();
  };

  const navItems = [
    { href: '/', icon: Home, label: t('nav.home') },
    { href: '/reels', icon: Video, label: t('nav.reels') },
    { href: '/publish', icon: PlusCircle, label: t('nav.publish'), isCenter: true },
    { href: '/messages', icon: MessagesSquare, label: t('nav.messages') },
    { href: '/chatbot', icon: Bot, label: t('nav.chat'), isChat: true },
  ];

  const renderNavItems = () => {
     return navItems.map((item) => {
        if (item.isCenter) {
            return (
                <Link href={item.href} key={item.href} className="-mt-8">
                    <div
                    className={cn(
                        'flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-110',
                        pathname === item.href && 'ring-4 ring-primary/30'
                    )}
                    >
                    <item.icon className="h-8 w-8" />
                    <span className="sr-only">{item.label}</span>
                    </div>
                </Link>
            )
        }
        if (item.isChat) {
             return (
                <Link href={item.href} key={item.href}>
                    <div
                    className={cn(
                        'relative flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary',
                        pathname === item.href && 'text-primary'
                    )}
                    >
                    <div className="relative">
                        <item.icon className="h-7 w-7" />
                         <div className={cn(
                            "absolute -inset-2 rounded-full bg-purple-500/20",
                            "animate-pulse"
                         )}></div>
                    </div>
                    <span className="text-xs font-medium">{item.label}</span>
                    </div>
                </Link>
             )
        }
        return (
            <Link href={item.href} key={item.href}>
                <div
                className={cn(
                    'flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary',
                    pathname === item.href && 'text-primary'
                )}
                >
                <item.icon className="h-6 w-6" />
                <span className="text-xs font-medium">{item.label}</span>
                </div>
            </Link>
        )
     });
  }


  return (
    <footer className="fixed bottom-0 z-40 w-full border-t bg-background/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-around">
        
        {renderNavItems()}

        {isUserLoading ? (
          <div className="flex flex-col items-center justify-center gap-1">
            <div className="h-6 w-6 rounded-full bg-muted animate-pulse" />
            <div className="h-2.5 w-8 rounded-md bg-muted animate-pulse" />
          </div>
        ) : !user ? (
           <Link href="/login">
            <div
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary',
                (pathname === '/login' || pathname.startsWith('/profile')) && 'text-primary'
              )}
            >
                <UserIcon className="h-6 w-6" />
                <span className="text-xs font-medium">{t('nav.profile')}</span>
            </div>
          </Link>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn(
                'flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary',
                 pathname.startsWith('/profile') && 'text-primary'
                )}>
                <Avatar className="h-6 w-6">
                  <AvatarImage
                    src={user.photoURL || undefined}
                    alt={user.displayName || ''}
                  />
                  <AvatarFallback>
                    {user.displayName?.charAt(0) || user.email?.charAt(0) || <UserIcon className="h-4 w-4" />}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium">{t('nav.profile')}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user.displayName || 'No Name'}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                 <DropdownMenuItem asChild>
                    <Link href={`/profile/${user.uid}`}>{t('nav.myProfile')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/publish">{t('nav.publishItem')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem>{t('nav.settings')}</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>{t('nav.logout')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </footer>
  );
}
