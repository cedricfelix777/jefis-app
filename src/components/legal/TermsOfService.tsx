'use client';

import React from 'react';
import { ShieldCheck, Scale, Globe, UserX, AlertTriangle, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Standardized Terms of Service Node.
 * Exhaustive legal disclosure for international compliance (App Store / Play Store).
 */
export function TermsOfService() {
  return (
    <div className="space-y-10 text-sm leading-relaxed text-foreground/80 font-medium pb-12 layout-isolate" style={{ contentVisibility: 'auto' }}>
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <Scale className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary">1. Acceptance of Terms & Eligibility</h3>
        </div>
        <div className="pl-1 space-y-4">
          <p>
            <span className="font-bold text-foreground italic">Legally Binding Contract:</span> By creating an account, downloading, accessing, or utilizing any feature within the Jefis ecosystem (including marketplace listings, social feeds, gaming arenas, and messaging hubs), you enter into a binding legal contract with Jefis. If you do not agree to every clause within these Terms, you must terminate your session and delete the application immediately.
          </p>
          <p>
            <span className="font-bold text-foreground italic">Age Requirement & Capacity:</span> You represent and warrant that you are at least 13 years of age (or the legal age of majority in your jurisdiction, typically 18 years of age, to participate in financial auctions, marketplace transactions, or service bookings). Minors between 13 and 18 must use the app under the supervision of a parent or legal guardian who agrees to be bound by these Terms.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <Globe className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary">2. User-Generated Content (UGC) & Standards</h3>
        </div>
        <div className="pl-1 space-y-4">
          <p>
            <span className="font-bold text-foreground italic">Content Ownership & Licensing:</span> You retain copyright ownership of any photos, video reels, audio streams, text, or marketplace assets you upload. However, by posting content on Jefis, you grant Jefis a worldwide, non-exclusive, royalty-free, sublicensable, and transferable license to host, store, cache, display, reproduce, and distribute your content across the ecosystem solely to operate and improve the platform.
          </p>
          <div className="bg-muted/30 p-6 rounded-[2rem] border-2 border-dashed border-primary/10 space-y-4">
            <p className="font-black text-[10px] uppercase tracking-widest text-primary">Prohibited Content Protocols:</p>
            <ul className="grid gap-4 text-xs italic font-medium">
                <li className="flex gap-3">
                    <span className="text-primary font-black shrink-0">a)</span> 
                    <span><strong>Sensitive Media</strong>: Any adult, explicit, or sexually suggestive imagery is strictly forbidden. This ensures our marketplace and social feeds remain safe and professional for the entire global community.</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-primary font-black shrink-0">b)</span> 
                    <span><strong>Harmful Speech</strong>: We maintain zero tolerance for hate speech, harassment, or content that promotes violence and discrimination based on race, religion, or identity.</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-primary font-black shrink-0">c)</span> 
                    <span><strong>Illegal Items & Scams</strong>: Posting drugs, weapons, or engaging in fraudulent financial schemes is prohibited. We actively monitor for scams to protect your trading node.</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-primary font-black shrink-0">d)</span> 
                    <span><strong>Intellectual Property</strong>: Only post content you own. Infringing on third-party copyrights or trademarks (using others&apos; photos or logos without permission) is not allowed.</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-primary font-black shrink-0">e)</span> 
                    <span><strong>System Security</strong>: The use of automated bots, scraping tools, or any malicious code designed to disrupt the ecosystem is a critical violation of our technical integrity.</span>
                </li>
            </ul>
          </div>
          <p>
            <span className="font-bold text-foreground italic">Automated Moderation & Takedowns:</span> Jefis utilizes automated content filtering and human review panels to monitor UGC. We reserve the absolute right to modify, censor, hide, or permanently erase any content that violates these standards without prior liability.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary">3. Account Security & Deletion</h3>
        </div>
        <div className="pl-1 space-y-4">
          <p>
            <span className="font-bold text-foreground italic">Credential Protection:</span> You are responsible for safeguarding your authentication credentials. You accept full responsibility for all activities occurring under your account profile.
          </p>
          <p>
            <span className="font-bold text-foreground italic">Privacy & Data:</span> Your data is processed in accordance with our Privacy Policy, complying with regional data privacy laws including the <span className="underline">Tanzania Personal Data Protection Act 2022</span> and GDPR.
          </p>
          <div className="bg-blue-50 p-5 rounded-2xl border border-blue-200">
             <p className="text-blue-900 font-bold flex items-center gap-2">
                <UserX className="h-4 w-4" /> Unrestricted Account Deletion
             </p>
             <p className="text-blue-800/80 text-xs mt-1">
                You have the absolute right to delete your account at any time via Settings. All associated data, including profile, listings, and history, will be permanently purged within 30 days.
             </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <FileText className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary">4. Marketplace Transactions</h3>
        </div>
        <div className="pl-1 space-y-4">
          <p>
            <span className="font-bold text-foreground italic">Platform Venue Disclaimer:</span> Jefis operates solely as a digital venue. Jefis is NOT a merchant, broker, auctioneer, or guarantor of any listed item or service.
          </p>
          <p>
            <span className="font-bold text-foreground italic">Transaction Risk:</span> All payments, inspections, and deliveries are strictly between the buyer and the seller. Jefis is not liable for non-delivery or misrepresentation.
          </p>
        </div>
      </section>

      <section className="space-y-4 pt-4 border-t border-dashed">
        <h3 className="text-sm font-black uppercase tracking-widest text-primary italic">5. DMCA Takedown Procedure</h3>
        <p className="text-xs">
          If you believe your copyrighted work has been posted without authorization, submit a notice to <span className="font-bold text-primary">copyright@jefis.app</span> including a description of the work and the exact URL location.
        </p>
      </section>

      <section className="space-y-4 pt-4 border-t border-dashed">
        <h3 className="text-sm font-black uppercase tracking-widest text-primary italic">6. Limitation of Liability</h3>
        <p className="text-xs italic">
          JEFIS IS PROVIDED &quot;AS IS&quot;. IN NO EVENT SHALL JEFIS, ITS DIRECTORS, OR AGENTS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, OR PUNITIVE DAMAGES RESULTING FROM YOUR USE OF THE PLATFORM.
        </p>
      </section>
    </div>
  );
}