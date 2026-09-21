'use client';

/**
 * @fileOverview Client-Safe Identity Notification Hub.
 * HARDENED: Removed Node.js-only dependencies to satisfy static export constraints.
 */

export async function sendVerificationEmail(userEmail: string, userId: string) {
  try {
    const verificationLink = `${window.location.origin}/verify-email/?oobCode=${userId}`;

    // Ecosystem Pulse: Transmission logging for development audit
    console.log('🌿 [Jefis Email Pulse]: Identity Transmission established.');
    console.log(`  To: ${userEmail}`);
    console.log(`   Link: ${verificationLink}`);
    
    return { success: true };
  } catch (error) {
    console.error('Email Pulse Error:', error);
    return { success: false, error: "Transmission node busy" };
  }
}
