"use client";

import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { TermsModal } from './terms-modal';
import { usePathname } from 'next/navigation';

/**
 * @fileOverview Global gatekeeper for Jefis compliance.
 * Checks if the identity node (including Guests) has a verified agreement on record.
 */
export function ComplianceProvider({ children }: { children: React.ReactNode }) {
  const { user, firestore, isUserLoading } = useFirebase() || {};
  const pathname = usePathname();
  const [showModal, setShowTerms] = useState(false);

  // Memoize the reference to the user's agreement document
  const agreementRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'userAgreements', user.uid);
  }, [user, firestore]);

  // Subscribe to the agreement document in real-time
  const { data: agreement, isLoading: isAgreementLoading } = useDoc(agreementRef);

  useEffect(() => {
    // 1. Skip check on auth pages
    if (pathname.includes('/login') || pathname.includes('/signup')) {
        setShowTerms(false);
        return;
    }

    // 2. Intercept if Auth is resolved and agreement node is missing
    if (!isUserLoading && user && !isAgreementLoading && !agreement) {
      setShowTerms(true);
    } else {
      setShowTerms(false);
    }
  }, [user, isUserLoading, agreement, isAgreementLoading, pathname]);

  const handleAccept = () => {
    try { localStorage.setItem('jefis-terms-accepted-v1', 'true'); } catch {}
    setShowTerms(false);
    setShowModal(false);
  };

  return (
    <>
      {children}
      {showModal && user && (
        <TermsModal 
          isOpen={showModal} 
          onAccept={handleAccept} 
          userEmail={user.email || 'guest@jefis.app'} 
        />
      )}
    </>
  );
}
