
'use client';

import { useEffect, useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Info, ShieldCheck } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

/**
 * @fileOverview Monitors recent login activity and alerts users about new device/IP logins.
 */
export function LoginAlert() {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const [hasAlerted, setHasAlerted] = useState(false);

  const activityQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'login_activity'),
      where('userId', '==', user.uid),
      where('status', '==', 'success'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
  }, [user, firestore]);

  const { data: activities, isLoading } = useCollection(activityQuery);

  useEffect(() => {
    if (!isLoading && activities && activities.length > 1 && !hasAlerted) {
      const current = activities[0];
      const previousLogins = activities.slice(1);

      // Check if current device or IP is "new"
      const isNewIp = !previousLogins.some(log => log.ipAddress === current.ipAddress);
      const isNewDevice = !previousLogins.some(log => log.userAgent === current.userAgent);

      if (isNewIp || isNewDevice) {
        toast({
          variant: "destructive",
          title: "Security Alert: New Login detected",
          description: `A session was started from a new ${isNewDevice ? 'device' : 'location'}. If this wasn't you, secure your account immediately.`,
          duration: 10000,
        });
        setHasAlerted(true);
      }
    }
  }, [activities, isLoading, hasAlerted, toast]);

  return null; // This component provides toast alerts only
}
