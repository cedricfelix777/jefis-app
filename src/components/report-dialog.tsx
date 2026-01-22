'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface ReportDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  reportedUserId: string;
  reportedContentId?: string;
  reportedContentType?: 'post' | 'comment' | 'profile';
}

const reportReasons = {
  spam: 'Spam or Misleading',
  scam: 'Scam or Fraud',
  fake_business: 'Fake Business Profile',
  abusive_behavior: 'Abusive or Hateful Behavior',
};

export function ReportDialog({
  isOpen,
  onOpenChange,
  reportedUserId,
  reportedContentId,
  reportedContentType,
}: ReportDialogProps) {
  const [reason, setReason] = useState<string | null>(null);
  const { user, firestore } = useFirebase();
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!user || !firestore || !reason) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in and select a reason to report.',
      });
      return;
    }

    const reportsCollection = collection(firestore, 'reports');
    addDocumentNonBlocking(reportsCollection, {
      reporterId: user.uid,
      reportedUserId,
      reportedContentId: reportedContentId || reportedUserId,
      reportedContentType: reportedContentType || 'profile',
      reason,
      timestamp: serverTimestamp(),
    });

    toast({
      title: 'Report Submitted',
      description: 'Thank you for helping us keep the community safe.',
    });
    onOpenChange(false);
    setReason(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report Content</DialogTitle>
          <DialogDescription>
            Why are you reporting this? Your report is anonymous.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup value={reason || ''} onValueChange={setReason} className="space-y-2 py-4">
          {Object.entries(reportReasons).map(([key, value]) => (
            <div key={key} className="flex items-center space-x-2">
              <RadioGroupItem value={key} id={`r-${key}`} />
              <Label htmlFor={`r-${key}`}>{value}</Label>
            </div>
          ))}
        </RadioGroup>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!reason}>Submit Report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}