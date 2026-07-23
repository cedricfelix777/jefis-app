'use client';

import { useState } from 'react';
import { useFirebase, updateDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { serverTimestamp, doc } from 'firebase/firestore';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  ChevronLeft,
  Loader2,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { TermsOfService } from './legal/TermsOfService';
import { SafetyDisclaimer } from './legal/SafetyDisclaimer';

interface TermsModalProps {
  isOpen: boolean;
  onAccept: () => void;
  userEmail: string;
}

/**
 * @fileOverview Unified Compliance Modal for Jefis Ecosystem.
 * Hardened with exhaustive legal disclosures and dual-node persistence.
 * Optimized with compacted header/footer for increased content visibility.
 */
export function TermsModal({ isOpen, onAccept, userEmail }: TermsModalProps) {
  const { user, firestore } = useFirebase() || {};
  const { toast } = useToast();
  const [step, setStep] = useState<'terms' | 'disclaimer'>('terms');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const getIpAddress = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch { return 'unknown'; }
  };

  const handleAcceptTerms = () => {
    if (!agreed) return;
    setAgreed(false); // Reset for disclaimer step
    setStep('disclaimer');
  };

  const handleFinalAccept = async () => {
    if (!agreed || !user || !firestore) return;

    setLoading(true);
    try {
      const ip = await getIpAddress();
      const now = Date.now();
      
      const agreementData = {
        userId: user.uid,
        userEmail: userEmail,
        termsAccepted: true,
        disclaimerAccepted: true,
        acceptedAt: serverTimestamp(),
        timestampMs: now,
        version: '1.2',
        ipAddress: ip,
        deviceInfo: typeof window !== 'undefined' ? navigator.userAgent : 'unknown',
      };

      // 1. Primary Compliance Node
      const agreementRef = doc(firestore, 'userAgreements', user.uid);
      setDocumentNonBlocking(agreementRef, agreementData, {});
      
      // 2. User Profile Identity Sync
      const userRef = doc(firestore, 'users', user.uid);
      updateDocumentNonBlocking(userRef, {
        termsAccepted: true,
        termsAcceptedAt: now,
        complianceVersion: '1.2'
      });

      toast({ 
        title: "Compliance Verified ✨", 
        description: "Your agreement has been archived to the ecosystem vault." 
      });
      
      onAccept();
    } catch (error) {
      console.error('Error saving agreement:', error);
      toast({ variant: 'destructive', title: "Compliance Error", description: "Identity sync failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[3rem] bg-card flex flex-col h-[90vh]">
        {step === 'terms' ? (
          <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
            <DialogHeader className="bg-primary p-5 text-white text-center shrink-0">
              <FileText className="mx-auto h-10 w-10 mb-2" />
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Terms of Service</DialogTitle>
              <DialogDescription className="text-white/80 font-medium italic">Ecosystem Protocol V1.2</DialogDescription>
            </DialogHeader>
            
            <ScrollArea className="flex-1 bg-muted/5 p-6">
              <TermsOfService />
            </ScrollArea>

            <DialogFooter className="p-6 border-t bg-background shrink-0 flex-col gap-4">
              <div className="flex items-center space-x-3 bg-primary/5 p-4 rounded-2xl border border-primary/20 w-full">
                <Checkbox 
                  id="terms-check" 
                  checked={agreed} 
                  onCheckedChange={(v) => setAgreed(!!v)}
                  className="h-6 w-6 rounded-lg"
                />
                <Label htmlFor="terms-check" className="text-xs font-bold cursor-pointer leading-relaxed">
                  I have read and agree to the <span className="text-primary italic">Jefis Terms of Service</span>.
                </Label>
              </div>
              <Button 
                onClick={handleAcceptTerms}
                disabled={!agreed}
                className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest shadow-xl bg-primary text-white gap-2"
              >
                Proceed to Safety Disclaimer <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
            <DialogHeader className="bg-[#A32D2D] p-5 text-white text-center shrink-0">
              <ShieldAlert className="mx-auto h-10 w-10 mb-2 animate-pulse" />
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Safety Disclaimer</DialogTitle>
              <DialogDescription className="text-white/80 font-medium italic">User Integrity & Liability Waiver</DialogDescription>
            </DialogHeader>

            <ScrollArea className="flex-1 bg-red-50/10 p-6">
              <SafetyDisclaimer />
            </ScrollArea>

            <DialogFooter className="p-6 border-t bg-background shrink-0 flex-col gap-4">
               <div className="flex items-center space-x-3 bg-red-50 p-4 rounded-2xl border border-red-200 w-full">
                <Checkbox 
                  id="disclaimer-check" 
                  checked={agreed} 
                  onCheckedChange={(v) => setAgreed(!!v)}
                  className="h-6 w-6 rounded-lg data-[state=checked]:bg-[#A32D2D] data-[state=checked]:border-[#A32D2D]"
                />
                <Label htmlFor="disclaimer-check" className="text-xs font-bold cursor-pointer text-[#A32D2D] leading-relaxed">
                  I Understand and Accept the <span className="italic">User Misconduct Disclaimer</span>.
                </Label>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full">
                <Button 
                    variant="ghost" 
                    onClick={() => { setStep('terms'); setAgreed(true); }}
                    className="h-16 rounded-[1.5rem] font-black uppercase italic text-[10px] tracking-widest opacity-40 hover:opacity-100"
                >
                    <ChevronLeft className="h-3 w-3 mr-1" /> Back
                </Button>
                <Button 
                    onClick={handleFinalAccept}
                    disabled={!agreed || loading}
                    className="h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest shadow-xl bg-[#A32D2D] hover:bg-[#8B2626] text-white gap-2"
                >
                    {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <><ShieldCheck className="h-5 w-5" /> Confirm & Enter</>}
                </Button>
              </div>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}