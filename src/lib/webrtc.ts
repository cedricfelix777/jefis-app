
'use client';

/**
 * @fileOverview Universal WebRTC Configuration for Jefis.
 * Utilizes public Google STUN servers for zero-cost peer discovery.
 */

export const servers = {
  iceServers: [
    {
      urls: [
        'stun:stun1.l.google.com:19302',
        'stun:stun2.l.google.com:19302',
      ],
    },
  ],
  iceCandidatePoolSize: 10,
};
