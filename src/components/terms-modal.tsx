'use client';

import { useState } from 'react';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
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
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface TermsModalProps {
  isOpen: boolean;
  onAccept: () => void;
  userEmail: string;
}

/**
 * @fileOverview Mandatory Legal Compliance Modal for Jefis.
 * Features a two-step verification process for T&Cs and the Liability Disclaimer.
 */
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

      await addDocumentNonBlocking(collection(firestore, 'userAgreements'), agreementData);
      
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
        description: "Failed to record your agreement. Please check your connection." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-card">
        {/* Step 1: Terms & Conditions */}
        {step === 'terms' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-primary p-8 text-white text-center space-y-2">
              <FileText className="mx-auto h-12 w-12 mb-2" />
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Terms of Service</DialogTitle>
              <DialogDescription className="text-white/80 font-medium">Please review our community standards and responsibilities.</DialogDescription>
            </div>
            
            <div className="p-8 space-y-6">
              <ScrollArea className="h-[40vh] rounded-2xl border bg-muted/30 p-6">
                <div className="space-y-6 text-sm leading-relaxed text-foreground/80 font-medium">
                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">1. Acceptance of Terms</h3>
                    <p>By signing in and using Jefis, you agree to comply with these Terms and Conditions. This is a legally binding agreement between you and the Jefis Ecosystem. If you do not agree, you must terminate your session immediately.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">2. User Responsibilities</h3>
                    <p>You are responsible for keeping your login credentials private and secure. All activities that occur under your account are your sole responsibility. You ensure that all information provided to the ecosystem is accurate and truthful.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">3. Prohibited Conduct</h3>
                    <p>You agree NOT to: Upload illegal or harmful content; Harass or abuse other users; Engage in scams or deceptive practices; Share sexually inappropriate material; or attempt to exploit the application's infrastructure.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">4. Content Ownership</h3>
                    <p>You retain ownership of content you create. By posting, you grant Jefis permission to store and display your content. We reserve the right to remove any content that violates these terms without prior notice.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-primary mb-2">5. Limitation of Liability</h3>
                    <p>We provide this service "AS IS" without warranties. To the fullest extent permitted by law, Jefis is not liable for indirect, incidental, or consequential damages resulting from user misconduct or technical issues.</p>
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

            <DialogFooter className="p-8 pt-0 flex-col sm:flex-row gap-4">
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

        {/* Step 2: Safety Disclaimer */}
        {step === 'disclaimer' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-[#A32D2D] p-8 text-white text-center space-y-2">
              <ShieldAlert className="mx-auto h-12 w-12 mb-2 animate-pulse" />
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Safety Disclaimer</DialogTitle>
              <DialogDescription className="text-white/80 font-medium">Critical notice regarding user misconduct and personal safety.</DialogDescription>
            </div>

            <div className="p-8 space-y-6">
              <ScrollArea className="h-[40vh] rounded-2xl border bg-red-50/30 p-6">
                <div className="space-y-6 text-sm leading-relaxed text-foreground/80 font-medium">
                  <div className="bg-red-50 border-l-4 border-[#A32D2D] p-4 rounded-r-xl">
                    <p className="text-xs font-black text-[#A32D2D] uppercase tracking-widest mb-1 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" /> Liability Waiver
                    </p>
                    <p className="text-[#A32D2D] font-bold">Your safety and legal protection depends on reading this carefully.</p>
                  </div>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 User Misconduct</h3>
                    <p>We are NOT responsible for the conduct of other users. Jefis does not pre-screen users for criminal history. Any interactions, including fraud, scams, or harassment, are between users. You use this platform at your own risk.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 Personal Safety</h3>
                    <p>Meeting other users in person is at YOUR OWN RISK. Jefis cannot verify identities. We strongly recommend meeting in public places, informing others of your plans, and trusting your instincts. We are not liable for physical harm.</p>
                  </section>

                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 Reporting Protocol</h3>
                    <p>If you suspect criminal activity, abuse, or exploitation, you MUST report it to Jefis support and local law enforcement immediately. Failure to report does not make the platform liable for user-caused harm.</p>
                  </section>
                  
                  <section>
                    <h3 className="font-black italic uppercase tracking-tighter text-lg text-[#A32D2D] mb-2">🚨 No Personal Safety Guarantee</h3>
                    <p>This is an online platform. We cannot protect you from physical harm or fraudulent behavior beyond digital restrictions. By clicking "Accept," you legally waive claims against Jefis for user misconduct.</p>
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
                {loading ? <Loader2 className="animate-spin" /> : <><CheckCircle2 className="h-5 w-5" /> Confirm & Enter Ecosystem</>}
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
