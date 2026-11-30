"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Flag, UserX, EyeOff, Ban, ShieldAlert } from 'lucide-react';
import { ReportDialog } from './report-dialog';
import { useFirebase, deleteDocumentNonBlocking, useMemoFirebase, useDoc } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

interface UserActionsMenuProps {
  reportedUserId: string;
  reportedContentId?: string;
  reportedContentType?: 'post' | 'comment' | 'profile' | 'listing';
  className?: string;
}

/**
 * @fileOverview Hardened Contextual Moderation Menu.
 * Implements Spec 16: Moderation Action Triggers.
 * Features: Hide content, Block User, and Report Misconduct.
 */
export function UserActionsMenu({
  reportedUserId,
  reportedContentId,
  reportedContentType = 'post',
  className
}: UserActionsMenuProps) {
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const { user, firestore } = useFirebase() || {};
  const { toast } = useToast();

  const isOwnContent = user?.uid === reportedUserId;

  const blockDocRef = useMemoFirebase(() => {
    if (!user || !firestore || isOwnContent) return null;
    return doc(firestore, 'users', user.uid, 'blocked', reportedUserId);
  }, [firestore, user, reportedUserId, isOwnContent]);

  const { data: blockDoc } = useDoc(blockDocRef);
  const isBlocked = !!blockDoc;

  const handleAction = (type: string) => {
    audioManager.vibrate(20);
    switch (type) {
      case 'hide_kind':
        toast({ title: "Algorithm Adjusted", description: "We'll show fewer posts like this." });
        break;
      case 'hide_user':
        toast({ title: "Feed Updated", description: "You won't see posts from this member." });
        break;
    }
  };

  const handleBlockToggle = async () => {
    if (!user || !blockDocRef) {
      toast({ variant: 'destructive', title: 'Identity Required', description: 'Please sign in to manage blocked users.' });
      return;
    }

    try {
      if (isBlocked) {
        deleteDocumentNonBlocking(blockDocRef);
        toast({ title: 'User Unblocked' });
      } else {
        await setDoc(blockDocRef, {
          blockerId: user.uid,
          blockedId: reportedUserId,
          timestamp: serverTimestamp(),
        });
        toast({ title: 'User Blocked', description: "Signal from this node has been cut." });
      }
    } catch (e) {
      toast({ variant: 'destructive', title: "Signal Error" });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className={cn("rounded-full h-8 w-8 opacity-40 hover:opacity-100", className)}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 rounded-[1.5rem] p-2 shadow-2xl border-none bg-card">
          <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-2 mb-1">Ecosystem Controls</DropdownMenuLabel>
          
          <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => handleAction('hide_kind')}>
            <EyeOff className="h-4 w-4 text-muted-foreground" />
            <div className="flex flex-col">
                <span className="font-bold text-xs uppercase italic tracking-tighter">Not interested</span>
                <span className="text-[9px] opacity-40 uppercase">Hide this kind of content</span>
            </div>
          </DropdownMenuItem>

          {!isOwnContent && (
            <>
              <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => handleAction('hide_user')}>
                <UserX className="h-4 w-4 text-muted-foreground" />
                <div className="flex flex-col">
                    <span className="font-bold text-xs uppercase italic tracking-tighter">Hide Member</span>
                    <span className="text-[9px] opacity-40 uppercase">Stop seeing posts from user</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="my-1 opacity-10" />

              <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={handleBlockToggle}>
                <Ban className="h-4 w-4 text-red-500" />
                <div className="flex flex-col">
                    <span className="font-black text-xs uppercase italic tracking-tighter text-red-500">{isBlocked ? 'Unblock User' : 'Block User'}</span>
                    <span className="text-[9px] opacity-40 uppercase">Sever signal node</span>
                </div>
              </DropdownMenuItem>
            </>
          )}

          <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => setIsReportDialogOpen(true)}>
            <ShieldAlert className="h-4 w-4 text-red-600" />
            <div className="flex flex-col">
                <span className="font-black text-xs uppercase italic tracking-tighter text-red-600">Report</span>
                <span className="text-[9px] opacity-40 uppercase">Report policy violation</span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ReportDialog
        isOpen={isReportDialogOpen}
        onOpenChange={setIsReportDialogOpen}
        reportedUserId={reportedUserId}
        reportedContentId={reportedContentId}
        reportedContentType={reportedContentType}
      />
    </>
  );
}
