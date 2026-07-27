'use client';

import React from 'react';
import { UserReactionsProvider } from '@/context/UserReactionsContext';

/**
 * @fileOverview Jefis Unified Client Providers.
 * Centralizes high-fidelity context handshakes to ensure stable hydration across the ecosystem.
 * Acts as a dedicated client node to prevent SSR context leaks.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <UserReactionsProvider>
      {children}
    </UserReactionsProvider>
  );
}
