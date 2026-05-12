'use client';

import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { TermsModal } from './terms-modal';

/**
 * @fileOverview Global gatekeeper for Jefis compliance.
 * Checks if the authenticated user has a recorded agreement.
 * If not, triggers the mandatory TermsModal.
 */
export function ComplianceProvider({ children }: { children: React.ReactNode }) {
  const { user, firestore, isUserLoading } = useFirebase();
  const [showModal, setShowTerms] = useState(false);

  // Memoize the reference to the user's agreement document
  const agreementRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'userAgreements', user.uid);
  }, [user, firestore]);

  // Subscribe to the agreement document in real-time
  const { data: agreement, isLoading: isAgreementLoading } = useDoc(agreementRef);

  useEffect(() => {
    // We only show the modal if:
    // 1. Auth check is finished and a user is present.
    // 2. The agreement check is finished.
    // 3. No agreement document exists for this UID.
    if (!isUserLoading && user && !isAgreementLoading && !agreement) {
      setShowTerms(true);
    } else {
      setShowTerms(false);
    }
  }, [user, isUserLoading, agreement, isAgreementLoading]);

  const handleAccept = () => {
    // The real-time listener (useDoc) will pick up the Firestore write 
    // from the modal and hide it automatically, but we set local state 
    // for immediate UI responsiveness.
    setShowTerms(false);
  };

  return (
    <>
      {children}
      {showModal && user && (
        <TermsModal 
          isOpen={showModal} 
          onAccept={handleAccept} 
          userEmail={user.email || ''} 
        />
      )}
    </>
  );
}
