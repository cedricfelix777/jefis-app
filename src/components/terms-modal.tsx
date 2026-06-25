'use client';

import { useState } from 'react';
import { useFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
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
  AlertTriangle,
  ChevronLeft,
  Loader2,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface TermsModalProps {
  isOpen: boolean;
  onAccept: () => void;
  userEmail: string;
}

export function TermsModal({ isOpen, onAccept, userEmail }: TermsModalProps) {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const [step, setStep] = useState<'terms' | 'disclaimer'>('terms');
  const [termsChecked, setTermsChecked] = useState(false);
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  const getIpAddress = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  };

  const handleAcceptTerms = () => {
    if (!termsChecked) return;
    setStep('disclaimer');
  };

  const handleFinalAccept = async () => {
    if (!disclaimerChecked || !user || !firestore) return;

    setLoading(true);
    try {
      const ip = await getIpAddress();
      
      const agreementData = {
        userId: user.uid,
        userEmail: userEmail,
        termsAccepted: true,
        disclaimerAccepted: true,
        acceptedAt: serverTimestamp(),
        version: '1.0',
        ipAddress: ip,
        deviceInfo: typeof window !== 'undefined' ? navigator.userAgent : 'unknown',
      };

      // Use setDoc with userId to ensure uniqueness per member
      const agreementRef = doc(firestore, 'userAgreements', user.uid);
      setDocumentNonBlocking(agreementRef, agreementData, {});
      
      toast({ 
        title: "Agreement Registered ✨", 
        description: "Welcome to the Jefis Ecosystem." 
      });
      
      onAccept();
    } catch (error) {
      console.error('Error saving agreement:', error);
      toast({ 
        variant: 'destructive', 
        title: "Compliance Error", 
        description: "Failed to record your agreement. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-card">
        {step === 'terms' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <DialogHeader className="bg-primary p-8 text-white text-center space-y-2">
              <FileText className="mx-auto h-12 w-12 mb-2" />
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Terms of Service</DialogTitle>
              <DialogDescription className="text-white/80 font-medium">Community standards and member responsibilities.</DialogDescription>
            </DialogHeader>
            
            <div className="p-8 space-y-6">
              <ScrollArea className="h-[40vh] rounded-2xl border bg-muted/30 p-6">
                <div className="space-y-6 text-sm leading-relaxed text-foreground/80 font-medium">
                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">1. Acceptance of Terms</h3>
                    <p>By signing in and using Jefis, you agree to comply with these Terms and Conditions. This is a legally binding agreement. If you do not agree, you must terminate your session immediately.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">2. User Responsibilities</h3>
                    <p>You are responsible for keeping your login credentials private and secure. You ensure that all information provided to the ecosystem is accurate and truthful.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">3. Prohibited Conduct</h3>
                    <p>You agree NOT to: Upload illegal content; Harass other users; Engage in scams; or attempt to exploit the platform infrastructure.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">4. Limitation of Liability</h3>
                    <p>Jefis is provided "AS IS". We are not liable for indirect damages resulting from user misconduct or technical issues.</p>
                  </section>
                </div>
              </ScrollArea>

              <div className="flex items-center space-x-3 bg-primary/5 p-4 rounded-2xl border border-primary/10">
                <Checkbox 
                  id="terms-check" 
                  checked={termsChecked} 
                  onCheckedChange={(v) => setTermsChecked(!!v)}
                  className="h-6 w-6 rounded-lg"
                />
                <Label htmlFor="terms-check" className="text-sm font-bold cursor-pointer">
                  ✅ I have read and agree to the <span className="text-primary italic">Terms & Conditions</span>
                </Label>
              </div>
            </div>

            <DialogFooter className="p-8 pt-0">
              <Button 
                onClick={handleAcceptTerms}
                disabled={!termsChecked}
                className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-primary gap-2"
              >
                Continue to Disclaimer <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === 'disclaimer' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <DialogHeader className="bg-[#A32D2D] p-8 text-white text-center space-y-2">
              <ShieldAlert className="mx-auto h-12 w-12 mb-2 animate-pulse" />
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Safety Disclaimer</DialogTitle>
              <DialogDescription className="text-white/80 font-medium">Critical notice regarding user misconduct and personal safety.</DialogDescription>
            </DialogHeader>

            <div className="p-8 space-y-6">
              <ScrollArea className="h-[40vh] rounded-2xl border bg-red-50/30 p-6">
                <div className="space-y-6 text-sm leading-relaxed text-foreground/80 font-medium">
                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 User Misconduct</h3>
                    <p>We are NOT responsible for the conduct of other users. Jefis does not pre-screen users for criminal history. Interactions are at your own risk.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 Personal Safety</h3>
                    <p>Meeting users in person is at YOUR OWN RISK. Jefis cannot verify identities. We recommend meeting in public places and trusting your instincts.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 Reporting Protocol</h3>
                    <p>If you suspect criminal activity, you MUST report it to Jefis support and local authorities immediately.</p>
                  </section>
                </div>
              </ScrollArea>

              <div className="flex items-center space-x-3 bg-red-50 p-4 rounded-2xl border border-red-100">
                <Checkbox 
                  id="disclaimer-check" 
                  checked={disclaimerChecked} 
                  onCheckedChange={(v) => setDisclaimerChecked(!!v)}
                  className="h-6 w-6 rounded-lg data-[state=checked]:bg-[#A32D2D]"
                />
                <Label htmlFor="disclaimer-check" className="text-sm font-bold cursor-pointer text-[#A32D2D]">
                  ✅ I Understand & Accept this <span className="italic">Liability Waiver</span>
                </Label>
              </div>
            </div>

            <DialogFooter className="p-8 pt-0 flex flex-col gap-3">
              <Button 
                onClick={handleFinalAccept}
                disabled={!disclaimerChecked || loading}
                className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-[#A32D2D] hover:bg-[#8B2626] gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <><CheckCircle2 className="h-5 w-5" /> Confirm & Enter Jefis</>}
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setStep('terms')}
                className="w-full h-10 font-black uppercase text-[10px] tracking-[0.2em] opacity-40 hover:opacity-100"
              >
                <ChevronLeft className="h-3 w-3 mr-1" /> Back to Terms
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
