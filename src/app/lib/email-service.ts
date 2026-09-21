'use client';

/**
 * @fileOverview Client-Safe Identity Notification Hub.
 * NOTE: In Static Export mode, Node.js-only modules like nodemailer are unavailable.
 * This node has been refactored to log transmissions to the console for development.
 * For production, integrate a REST-based email provider (e.g., SendGrid, Postmark).
 */

export async function sendVerificationEmail(userEmail: string, userId: string) {
  try {
    const verificationLink = `${window.location.origin}/verify-email/?oobCode=${userId}`;

    console.log('🌿 [Jefis Email Pulse]: Deployment Initiated');
    console.log(`  To: ${userEmail}`);
    console.log(`  Link: ${verificationLink}`);
    
    // Stub for future REST-based transmission pulse
    return { success: true };
  } catch (error) {
    console.error('Email Pulse Error:', error);
    return { success: false, error: "Transmission node busy" };
  }
}
