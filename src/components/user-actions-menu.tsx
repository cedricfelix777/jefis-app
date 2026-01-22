'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Flag, UserX } from 'lucide-react';
import { ReportDialog } from './report-dialog';
import { useFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, useMemoFirebase, useDoc } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


interface UserActionsMenuProps {
  reportedUserId: string;
  reportedContentId?: string;
  reportedContentType?: 'post' | 'comment' | 'profile';
}

export function UserActionsMenu({
  reportedUserId,
  reportedContentId,
  reportedContentType,
}: UserActionsMenuProps) {
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const { user, firestore } = useFirebase();
  const { toast } = useToast();

  const isOwnContent = user?.uid === reportedUserId;

  const blockDocRef = useMemoFirebase(() => {
    if (!user || !firestore || isOwnContent) return null;
    return doc(firestore, 'users', user.uid, 'blocked', reportedUserId);
  }, [firestore, user, reportedUserId, isOwnContent]);

  const { data: blockDoc } = useDoc(blockDocRef);
  const isBlocked = !!blockDoc;

  const handleBlockToggle = () => {
    if (!user || !blockDocRef) {
      toast({ variant: 'destructive', title: 'Please log in to block users.' });
      return;
    }

    if (isBlocked) {
      deleteDocumentNonBlocking(blockDocRef);
      toast({ title: 'User Unblocked' });
    } else {
      setDocumentNonBlocking(blockDocRef, {
        blockerId: user.uid,
        blockedId: reportedUserId,
        timestamp: serverTimestamp(),
      }, {});
      toast({ title: 'User Blocked' });
    }
  };

  if (isOwnContent || !user) {
    return null; // Don't show menu for own content/profile or if not logged in
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleBlockToggle}>
            <UserX className="mr-2 h-4 w-4" />
            <span>{isBlocked ? 'Unblock User' : 'Block User'}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsReportDialogOpen(true)}>
            <Flag className="mr-2 h-4 w-4" />
            <span>Report</span>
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