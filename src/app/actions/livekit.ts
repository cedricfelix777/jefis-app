// 'use server' disabled for static export

import { AccessToken } from 'livekit-server-sdk';
import { z } from 'zod';

/**
 * @fileOverview LiveKit Access Token Deployment Node.
 * Securely generates JWT tokens for audio and video rooms.
 */

const GenerateTokenSchema = z.object({
  roomName: z.string(),
  participantName: z.string(),
  participantIdentity: z.string(),
  canPublish: z.boolean().default(false),
  canSubscribe: z.boolean().default(true),
});

export async function generateLiveKitToken(input: z.infer<typeof GenerateTokenSchema>) {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    throw new Error('Signal Mismatch: LiveKit environment variables not configured.');
  }

  const at = new AccessToken(apiKey, apiSecret, {
    identity: input.participantIdentity,
    name: input.participantName,
  });

  at.addGrant({
    roomJoin: true,
    room: input.roomName,
    canPublish: input.canPublish,
    canSubscribe: input.canSubscribe,
    canPublishData: true,
    // Enable video for auctions if requested
    videoJoin: true,
  });

  return {
    token: await at.toJwt(),
    serverUrl: wsUrl
  };
}
