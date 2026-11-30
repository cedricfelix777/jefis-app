"use client";

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc, serverTimestamp, setDoc, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  MoreVertical, 
  Ban, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  ShieldCheck,
  Briefcase,
  User as UserIcon,
  Loader2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { VerificationBadge } from '@/components/verification-badge';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview User identity and moderation management.
 * Hardened with limit(100) and explicit search query filtering.
 */
export default function UserManagementPage() {
  const { firestore } = useFirebase() || {};
  const { toast } = useToast();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  // Establish production query node with limit
  const usersQuery = useMemo(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'users'), 
        orderBy('createdAt', 'desc'),
        limit(100)
    );
  }, [firestore]);

  const { data: users, isLoading } = useCollection<any>(usersQuery);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(u => 
      u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  const handleAction = async (userId: string, action: 'warn' | 'suspend' | 'ban' | 'pardon', userName: string) => {
    if (!firestore) return;
    const userRef = doc(firestore, 'users', userId);
    const actionRef = collection(firestore, 'moderation', 'accountActions', 'logs');

    try {
      const statusMap: any = { warn: 'active', suspend: 'suspended', ban: 'banned', pardon: 'active' };
      await updateDoc(userRef, { status: statusMap[action] });
      
      await setDoc(doc(actionRef), {
        userId,
        userName,
        action,
        timestamp: serverTimestamp(),
        performedBy: 'Admin'
      });

      toast({ title: `Action Executed: ${action.toUpperCase()}`, description: `${userName} status updated.` });
    } catch (e) {
      toast({ variant: 'destructive', title: "Action Failed" });
    }
  };

  const promoteToRole = async (userId: string, role: string) => {
    if (!firestore) return;
    const userRef = doc(firestore, 'users', userId);
    try {
      await updateDoc(userRef, { role });
      toast({ title: "Permissions Escalated ✨", description: `User promoted to ${role}.` });
    } catch (e) {
      toast({ variant: 'destructive', title: "Promotion Failed" });
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Member Audit</h1>
          <p className="text-muted-foreground font-medium">Manage user identities, roles, and safety standings.</p>
        </div>
        <div className="relative w-full md:w-80 shadow-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search by name or email..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="h-14 pl-12 rounded-2xl border-none bg-card shadow-inner"
          />
        </div>
      </header>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((user: any) => (
            <Card key={user.id} className={cn(
              "rounded-3xl border-none shadow-xl hover:shadow-2xl transition-all group overflow-hidden",
              user.status === 'suspended' ? "bg-amber-50" : user.status === 'banned' ? "bg-red-50" : "bg-card"
            )}>
              <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                   <div className="relative">
                      <Avatar className="h-16 w-16 border-4 border-background shadow-lg">
                        <AvatarImage src={user.profilePictureUrl} />
                        <AvatarFallback className="text-xl font-black italic uppercase">{user.displayName?.[0]}</AvatarFallback>
                      </Avatar>
                      {user.status !== 'active' && (
                        <div className="absolute -bottom-1 -right-1 bg-red-500 text-white rounded-full p-1 border-2 border-background">
                          <Ban className="h-3 w-3" />
                        </div>
                      )}
                   </div>
                   <div className="space-y-1 text-center sm:text-left">
                      <div className="flex items-center gap-2 justify-center sm:justify-start">
                        <h3 className="text-xl font-black italic uppercase tracking-tighter leading-none">{user.displayName}</h3>
                        <VerificationBadge status={user.emailVerified} />
                      </div>
                      <p className="text-xs text-muted-foreground font-medium">{user.email}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                         <RoleBadge role={user.role || 'user'} />
                         <StatusBadge status={user.status || 'active'} />
                         <span className="text-[10px] font-black uppercase opacity-30 flex items-center gap-1">
                           <Clock className="h-3 w-3" /> Joined {user.createdAt?.toDate ? format(user.createdAt.toDate(), 'MMM yyyy') : 'Recent'}
                         </span>
                      </div>
                   </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="rounded-xl h-11 px-6 font-bold gap-2 group-hover:border-primary/20" onClick={() => router.push(`/profile/${user.id}`)}>
                      <UserIcon className="h-4 w-4" /> View Vibe
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full h-11 w-11"><MoreVertical className="h-5 w-5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-2xl">
                        <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Ecosystem Actions</DropdownMenuLabel>
                        <DropdownMenuItem className="rounded-xl gap-3" onClick={() => handleAction(user.id, 'warn', user.displayName)}>
                          <AlertTriangle className="h-4 w-4 text-amber-500" /> Send Warning
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-xl gap-3" onClick={() => handleAction(user.id, 'suspend', user.displayName)}>
                          <Clock className="h-4 w-4 text-orange-600" /> Suspend Access
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-xl gap-3 text-destructive" onClick={() => handleAction(user.id, 'ban', user.displayName)}>
                          <Ban className="h-4 w-4" /> Permanent Ban
                        </DropdownMenuItem>
                        {user.status !== 'active' && (
                          <DropdownMenuItem className="rounded-xl gap-3 text-green-600" onClick={() => handleAction(user.id, 'pardon', user.displayName)}>
                            <CheckCircle2 className="h-4 w-4" /> Pardon Member
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Identity Escalation</DropdownMenuLabel>
                        <DropdownMenuItem className="rounded-xl gap-3" onClick={() => promoteToRole(user.id, 'moderator')}>
                          <ShieldCheck className="h-4 w-4 text-blue-600" /> Promote to Moderator
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-xl gap-3" onClick={() => promoteToRole(user.id, 'seller')}>
                          <Briefcase className="h-4 w-4 text-indigo-600" /> Verify as Merchant
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
             <UserIcon className="h-16 w-16 mx-auto opacity-10 mb-4" />
             <p className="italic opacity-30 font-bold uppercase text-sm tracking-widest">No members found matching &quot;{searchQuery}&quot;</p>
          </div>
        )}
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const colors: any = {
    admin: "bg-red-500 text-white",
    moderator: "bg-blue-600 text-white",
    seller: "bg-indigo-600 text-white",
    user: "bg-muted text-muted-foreground"
  };
  return (
    <span className={cn("text-[8px] px-2 py-0.5 rounded-full font-black uppercase italic tracking-tighter shadow-sm", colors[role])}>
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: any = {
    active: "text-green-600",
    suspended: "text-amber-600",
    banned: "text-red-600"
  };
  return (
    <span className={cn("text-[9px] font-black uppercase italic tracking-tighter flex items-center gap-1", colors[status])}>
      <div className={cn("h-1.5 w-1.5 rounded-full", status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-current')} />
      {status}
    </span>
  );
}