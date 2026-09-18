'use client';

import React from 'react';
import { ShieldAlert, Zap, AlertTriangle, ShieldCheck, UserX, MapPin, SearchCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Standardized Safety Disclaimer Node.
 * Mandatory disclosures for decentralized P2P ecosystems.
 * UPDATED: Enhanced venue protocols with clearer explanations and simple language.
 */
export function SafetyDisclaimer() {
  return (
    <div className="space-y-10 text-sm leading-relaxed text-foreground/80 font-medium pb-12 layout-isolate" style={{ contentVisibility: 'auto' }}>
      <section className="space-y-6">
        <div className="flex items-start gap-4 bg-red-50 p-6 rounded-[2rem] border-2 border-red-200 shadow-sm">
            <div className="h-12 w-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-xl shrink-0 mt-1">
                <ShieldAlert className="h-7 w-7" />
            </div>
            <div className="space-y-2">
                <h3 className="text-xl font-black italic uppercase tracking-tighter text-red-900 leading-none">User Misconduct & No Pre-Screening</h3>
                <p className="text-xs font-bold text-red-800/80 leading-relaxed uppercase tracking-tighter italic">
                    Critical Notice: Identity and Background Verification Nodes are not active for the general public.
                </p>
            </div>
        </div>
        
        <div className="pl-1 space-y-4">
          <p>
            <span className="font-bold text-foreground">No Identity or Criminal Verification:</span> The Jefis platform functions as a decentralized digital ecosystem. Jefis does not conduct criminal background checks, identity verifications, or employment screenings on its registered users. 
          </p>
          <p>
            <span className="font-bold text-foreground">Assumption of Risk:</span> You acknowledge that any interaction, transaction, or relationship initiated through Jefis is conducted at your <span className="underline">sole risk</span>. Jefis makes no representations regarding the character or legitimacy of any user.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary">Personal Safety & Physical Meetups</h3>
        </div>
        <div className="pl-1 space-y-4">
          <p>Arranging in-person meetings for marketplace goods exchanges or services carries inherent physical risks. You are solely responsible for taking all necessary safety precautions.</p>
          
          <div className="bg-muted/30 p-6 rounded-[2.2rem] border-2 border-dashed border-primary/10 space-y-4">
            <p className="font-black text-[10px] uppercase tracking-widest text-primary flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" /> Mandatory Public Venue Protocols:
            </p>
            <ul className="space-y-5 text-xs italic font-medium">
              <li className="flex gap-3">
                <span className="text-primary font-black shrink-0">1.</span> 
                <span><strong>Choose Busy Public Places</strong>: Always meet in well-lit, crowded areas like shopping malls or popular cafes. Being around other people provides a much safer environment for both the buyer and the seller.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-black shrink-0">2.</span> 
                <span><strong>Stay on Neutral Ground</strong>: Never go to someone&apos;s private home or invite a stranger to yours. Avoid meeting in quiet parks, dark streets, or any place you don&apos;t know well.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-black shrink-0">3.</span> 
                <span><strong>Guard Your Private Data</strong>: Keep your home address, bank PIN numbers, and private passwords to yourself. A genuine user will only want to discuss the item or service you are trading.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-black shrink-0">4.</span> 
                <span><strong>Inform Someone You Trust</strong>: Before leaving for the meeting, tell a friend or family member where you are going, who you are meeting, and what time you expect to be back.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-black shrink-0">5.</span> 
                <span><strong>Trust Your Feelings</strong>: If you feel uncomfortable, or if the other person acts strangely, it is perfectly okay to end the meeting and leave immediately. Your safety is always more important than any deal.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-black shrink-0">6.</span> 
                <span><strong>Verify Identity & Ratings</strong>: Check the user&apos;s profile and feedback ratings before you meet. Dealing with members who have verified badges or positive community history adds an extra layer of trust.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <SearchCheck className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary">Reporting & Moderation</h3>
        </div>
        <div className="pl-1 space-y-4">
          <p><span className="font-bold text-foreground italic">Strict Zero-Tolerance Policy:</span> Jefis enforces a zero-tolerance policy against abusive, deceptive, fraudulent, or unlawful conduct.</p>
          <p><span className="font-bold text-foreground italic">24-Hour Moderation Response SLA:</span> Our teams review reported content continuously. Reported violations will be addressed within <span className="font-black">24 hours</span> of submission, resulting in bans or content purge.</p>
          <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 flex items-start gap-3">
            <Zap className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[10px] font-bold text-amber-900 uppercase italic">
                Jefis reserves the right to cooperate fully with law enforcement agencies and preserve records for criminal investigations without prior notice.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}