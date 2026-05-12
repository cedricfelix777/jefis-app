
import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

/**
 * @fileOverview Backend endpoint for handling email verification logic.
 */

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  try {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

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
