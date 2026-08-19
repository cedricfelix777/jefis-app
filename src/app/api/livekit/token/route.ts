import { AccessToken } from 'livekit-server-sdk';
import { NextRequest, NextResponse } from 'next/server';

/**
 * @fileOverview High-Fidelity LiveKit Token Gateway.
 * Generates JWTs for audio and video rooms.
 */

export async function POST(req: NextRequest) {
  try {
    const { roomName, participantName, participantIdentity, canPublish } = await req.json();

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      return NextResponse.json({ error: "Configuration Error" }, { status: 500 });
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantIdentity,
      name: participantName,
    });

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: canPublish || false,
      canSubscribe: true,
    });

    return NextResponse.json({ token: await at.toJwt() });
  } catch (error) {
    return NextResponse.json({ error: "Token Generation Failed" }, { status: 500 });
  }
}
