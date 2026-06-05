import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

/**
 * @fileOverview Backend endpoint for handling email verification logic.
 * Hardened with lazy admin initialization.
 */

function getDb() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  return admin.firestore();
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  try {
    const db = getDb();
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Atomically update verification status
    await userRef.update({
      emailVerified: true,
      identityStatus: 'verified',
      verifiedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Verification API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
