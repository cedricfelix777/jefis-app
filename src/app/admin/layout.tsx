'use client';

import React, { useEffect, useState } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

/**
 * @fileOverview Admin layout with high-fidelity security guard.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, firestore, isUserLoading } = useFirebase();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  const adminRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'admins', user.uid);
  }, [user, firestore]);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: adminDoc, isLoading: isAdminDocLoading } = useDoc(adminRef);
  const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !isAdminDocLoading && !isUserDocLoading) {
      // Check if user exists in admins collection or has admin/moderator role
      const isGlobalAdmin = !!adminDoc;
      const hasPrivilegedRole = userData?.role === 'admin' || userData?.role === 'moderator';

      if (isGlobalAdmin || hasPrivilegedRole) {
        setAuthorized(true);
      } else {
        setAuthorized(false);
      }
    }
  }, [user, isUserLoading, adminDoc, isAdminDocLoading, userData, isUserDocLoading]);

  if (isUserLoading || isAdminDocLoading || isUserDocLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !authorized) {
    return (
      <div className="container max-w-2xl mx-auto py-32 px-4 text-center space-y-8">
        <div className="h-24 w-24 bg-red-100 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner">
          <ShieldAlert className="h-12 w-12 text-red-600" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-red-600">Access Restricted</h1>
          <p className="text-muted-foreground font-medium max-w-sm mx-auto">
            This sector is reserved for Jefis Ecosystem Administrators. Your credentials do not grant access to this coordinate.
          </p>
        </div>
        <Button className="rounded-full px-8 h-12 font-black uppercase italic" asChild>
          <Link href="/">Return to Hub</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] -mt-40 bg-muted/20">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-8 pb-32">
        {children}
      </main>
    </div>
  );
}
