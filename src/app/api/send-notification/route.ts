import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

/**
 * @fileOverview FCM Distribution Node.
 * Hardened with lazy admin initialization.
 */

function getMessaging() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  return { 
    messaging: admin.messaging(), 
    firestore: admin.firestore() 
  };
}

export async function POST(request: NextRequest) {
  try {
    const { receiverId, title, body, icon, data } = await request.json();

    if (!receiverId || !title || !body) {
      return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 400 });
    }

    const { messaging, firestore } = getMessaging();

    // Get receiver's FCM token from Firestore
    const userDoc = await firestore.collection('users').doc(receiverId).get();
    if (!userDoc.exists) {
      return NextResponse.json({ success: false, error: 'Receiver not found' }, { status: 404 });
    }

    const userData = userDoc.data();
    const fcmToken = userData?.fcmToken;

    if (!fcmToken) {
        return NextResponse.json({ success: true, message: 'User has no FCM token' });
    }

    // Construct the notification message
    const payload = {
      notification: {
        title: title,
        body: body,
        icon: icon || '/logo.png',
      },
      data: data || {},
      token: fcmToken,
    };

    // Send the message
    await messaging.send(payload);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error sending FCM message:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
