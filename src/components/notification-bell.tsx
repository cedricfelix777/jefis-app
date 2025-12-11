
'use client';

import { Bell } from 'lucide-react';
import { useUser } from '@/firebase';
import { requestNotificationPermission } from '@/firebase/messaging';
import { Button } from './ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from '@/components/ui/sheet';

export function NotificationBell() {
    const { user } = useUser();

    const handleEnableNotifications = () => {
        requestNotificationPermission();
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Bell className="h-5 w-5" />
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Notifications</SheetTitle>
                </SheetHeader>
                <div className="mt-8 text-center text-sm text-muted-foreground">
                    <p className="mb-4">You have no new notifications.</p>
                    {user && (
                      <Button onClick={handleEnableNotifications}>
                        Enable Push Notifications
                      </Button>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
