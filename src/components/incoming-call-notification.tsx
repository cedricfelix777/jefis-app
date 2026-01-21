
'use client';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Call = {
  id: string;
  callerName: string;
  callerAvatar: string;
  type: 'video' | 'audio';
};

interface IncomingCallNotificationProps {
  call: Call;
  onClose: () => void;
}

export function IncomingCallNotification({ call, onClose }: IncomingCallNotificationProps) {
  const { firestore } = useFirebase();
  const router = useRouter();

  const handleAccept = () => {
    router.push(`/call/${call.id}`);
    onClose();
  };

  const handleReject = () => {
    if (!firestore) return;
    const callDocRef = doc(firestore, 'calls', call.id);
    updateDocumentNonBlocking(callDocRef, { status: 'rejected' });
    onClose();
  };

  return (
    <AlertDialog open={true} onOpenChange={(open) => !open && handleReject()}>
      <AlertDialogContent>
        <AlertDialogHeader className="items-center text-center">
          <Avatar className="h-20 w-20 mb-4">
            <AvatarImage src={call.callerAvatar} />
            <AvatarFallback>{call.callerName?.charAt(0)}</AvatarFallback>
          </Avatar>
          <AlertDialogTitle className="text-2xl">{call.callerName}</AlertDialogTitle>
          <AlertDialogDescription>
            Incoming {call.type} call...
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex justify-around mt-6">
          <Button
            variant="destructive"
            size="lg"
            className="rounded-full h-16 w-16"
            onClick={handleReject}
          >
            <PhoneOff className="h-7 w-7" />
          </Button>
          <Button
            variant="default"
            size="lg"
            className="rounded-full h-16 w-16 bg-green-500 hover:bg-green-600"
            onClick={handleAccept}
          >
            {call.type === 'video' ? <Video className="h-7 w-7" /> : <Phone className="h-7 w-7" />}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
