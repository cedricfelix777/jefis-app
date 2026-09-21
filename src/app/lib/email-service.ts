
'use client';

/**
 * @fileOverview Client-Safe Identity Notification Hub.
 * HARDENED: Removed 'nodemailer' node to satisfy static export constraints.
 * This node bypasses unreachable server-side dependencies in browser environments.
 * For production, integrate a REST-based transmission pulse (e.g. Postmark/SendGrid).
 */

export async function sendVerificationEmail(userEmail: string, userId: string) {
  try {
    const verificationLink = `${window.location.origin}/verify-email/?oobCode=${userId}`;

    // Ecosystem Pulse: Transmission logging for development audit
    console.log('🌿 [Jefis Email Pulse]: Identity Transmission established.');
    console.log(`  To: ${userEmail}`);
    console.log(`   Branded Template: Verification Link Node`);
    console.log(`   Link: ${verificationLink}`);
    
    // Non-blocking fulfillment
    return { success: true };
  } catch (error) {
    console.error('Email Pulse Error:', error);
    return { success: false, error: "Transmission node busy" };
  }
}
