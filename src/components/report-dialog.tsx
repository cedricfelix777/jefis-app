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
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, ShieldAlert, Loader2 } from 'lucide-react';

interface ReportDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  reportedUserId: string;
  reportedContentId?: string;
  reportedContentType?: 'post' | 'comment' | 'profile' | 'listing';
}

const reportReasons = {
  fraud_scam: 'Fraud / Scam',
  harassment_threats: 'Harassment / Threats',
  illegal_activity: 'Illegal Activity',
  explicit_content: 'Explicit Content',
  fake_account: 'Fake Account',
  misleading_spam: 'Spam or Misleading',
};

export function ReportDialog({
  isOpen,
  onOpenChange,
  reportedUserId,
  reportedContentId,
  reportedContentType,
}: ReportDialogProps) {
  const [reason, setReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!user || !firestore || !reason || !description.trim()) {
      toast({
        variant: 'destructive',
        title: 'Missing Context',
        description: 'Please select a reason and describe what happened.',
      });
      return;
    }

    setLoading(true);

    try {
        const reportsCollection = collection(firestore, 'reports');
        await addDocumentNonBlocking(reportsCollection, {
            reporterId: user.uid,
            reportedUserId,
            reportedContentId: reportedContentId || reportedUserId,
            reportedContentType: reportedContentType || 'profile',
            reason,
            description: description.trim(),
            timestamp: serverTimestamp(),
            status: 'pending',
        });

        toast({
            title: 'Report Submitted ✨',
            description: 'Our team will review this incident within 24 hours.',
        });
        onOpenChange(false);
        setReason(null);
        setDescription('');
    } catch (error) {
        toast({ variant: 'destructive', title: "Submission Failed" });
    } finally {
        setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-card">
        <DialogHeader className="bg-[#A32D2D] p-6 text-white text-center space-y-2">
          <ShieldAlert className="mx-auto h-10 w-10 mb-2 animate-pulse" />
          <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Report Content</DialogTitle>
          <DialogDescription className="text-white/80 font-medium italic">Maintaining Jefis Safety Standards</DialogDescription>
        </DialogHeader>
        
        <div className="p-8 space-y-6">
            <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Primary Reason</Label>
                <RadioGroup value={reason || ''} onValueChange={setReason} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(reportReasons).map(([key, value]) => (
                    <div key={key} className="flex items-center space-x-2 bg-muted/40 p-3 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                        <RadioGroupItem value={key} id={`r-${key}`} />
                        <Label htmlFor={`r-${key}`} className="text-xs font-bold leading-none cursor-pointer">{value}</Label>
                    </div>
                ))}
                </RadioGroup>
            </div>

            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Contextual Details</Label>
                <Textarea 
                    placeholder="Describe exactly what happened..." 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[120px] rounded-2xl bg-muted/30 border-none shadow-inner p-4"
                />
            </div>

            <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-red-900 leading-relaxed italic uppercase">
                    Misuse of the reporting system may lead to temporary session restrictions. Please report only genuine violations.
                </p>
            </div>
        </div>

        <DialogFooter className="p-8 pt-0">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl uppercase font-black tracking-widest text-[10px] opacity-40">Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!reason || !description.trim() || loading}
            className="rounded-xl h-12 px-8 font-black uppercase tracking-tighter bg-[#A32D2D] hover:bg-[#8B2626] text-white shadow-xl shadow-red-900/10"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Submit To Jefis Security"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
