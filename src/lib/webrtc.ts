
'use client';

// Free public STUN servers provided by Google.
// For a production application, you would also need TURN servers
// to handle connections behind symmetric NATs.
export const servers = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },
  ],
  iceCandidatePoolSize: 10,
};
