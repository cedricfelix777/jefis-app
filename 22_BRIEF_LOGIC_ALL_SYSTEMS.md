# 22 | Ecosystem Systems: Brief Logic

## 1. IDENTITY SYSTEM (Auth & Onboarding)
- **Flow**: Firebase Auth -> Firestore `users` node creation -> Multi-step Personalization.
- **Logic**: Anonymous sessions allowed for "Discovery Mode"; Full Identity Sync required for "Trade Mode" (Listings/Messaging).
- **Verification**: Blue Badge logic requires manual Admin review of `identityStatus: pending` nodes.

## 2. TRADE SYSTEM (Marketplace & RFQ)
- **Marketplace**: Hybrid Search (Semantic Vector + Geohash). 4:3 Grid density.
- **RFQ (Request for Quote)**: B2B logic. Buyer sends `quotationRequest` -> Seller responds with `quotationReply` -> Chat node establishes for negotiation.
- **Monetization**: Featured listings use an atomic `isFeatured` flag, prioritized by the Estel Discovery Algorithm.

## 3. PULSE SYSTEM (Real-Time RTDB)
- **Multiplayer Handshake**: Room Code generated in RTDB -> Opponent joins via listener -> Turn-based state machine begins.
- **Live Auctions**: Broadcaster creates node -> Participants bid via atomic `increment()` in RTDB -> <50ms sync latency.
- **Counters**: Likes/Views stored in RTDB to eliminate Firestore write costs. Batched flush to Firestore every 30s for archival.

## 4. TRANSMISSION SYSTEM (Media)
- **Processing**: Client-side compression -> Firebase Storage upload -> Cloud Function trigger.
- **Transcoding**: FFmpeg generates 360p/480p/720p HLS tiers for adaptive Reel playback.
- **Delivery**: HLS.js (Web) / VideoPlayer (Mobile) handles bitrate switching based on network node quality.

## 5. INTELLIGENCE SYSTEM (Estel AI)
- **Model**: Gemini 3.1 Flash-Lite for low-latency reasoning.
- **Tools**: Authorized access to `queryProductDatabase`.
- **Guardrails**: Context window capped at 2000 chars; responses strictly < 3 sentences.
