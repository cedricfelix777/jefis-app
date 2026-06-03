'use client';

import React from 'react';

/**
 * @fileOverview Global error boundary for the Jefis Ecosystem.
 * Captures runtime exceptions and provides a branded recovery protocol.
 */
export default function Error({ error, reset }: { error: Error, reset: () => void }) {
  return (
    <div style={{
      padding: 40,
      textAlign: 'center',
      color: '#fff',
      background: '#1a0a2e',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'sans-serif'
    }}>
      <div style={{
        marginBottom: 24,
        padding: 24,
        background: 'rgba(217, 72, 15, 0.1)',
        borderRadius: '2.5rem',
        border: '2px solid rgba(217, 72, 15, 0.2)'
      }}>
        <h2 style={{ 
          color: '#d9480f', 
          fontSize: '2.5rem', 
          fontWeight: '900', 
          fontStyle: 'italic', 
          textTransform: 'uppercase', 
          letterSpacing: '-0.05em',
          margin: 0
        }}>
          System Node Failure
        </h2>
      </div>
      <p style={{ 
        opacity: 0.7, 
        maxWidth: 400, 
        fontSize: '1.1rem', 
        lineHeight: 1.6, 
        fontStyle: 'italic',
        margin: '0 0 32px 0'
      }}>
        "{error.message || 'An unexpected strategic mismatch occurred in the ecosystem archives.'}"
      </p>
      <button 
        onClick={reset} 
        style={{
          padding: '16px 40px',
          background: '#d9480f',
          color: '#fff',
          border: 'none',
          borderRadius: '1.2rem',
          cursor: 'pointer',
          fontWeight: '900',
          textTransform: 'uppercase',
          fontStyle: 'italic',
          boxShadow: '0 10px 30px rgba(217, 72, 15, 0.3)',
          transition: 'all 0.2s ease-in-out'
        }}
      >
        Re-Sync Node
      </button>
    </div>
  );
}
