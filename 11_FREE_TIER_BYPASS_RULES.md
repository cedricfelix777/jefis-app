# 11 | Free Tier Bypass & Cost Optimization

## 1. REAL-TIME PULSE (RTDB)
- **Rule**: Use RTDB for ALL counters (Likes, Views, CommentsCount).
- **Reason**: Firestore writes are expensive. RTDB writes are negligible.
- **Bypass**: Periodically batch-flush RTDB totals to Firestore for permanent archival.

## 2. ESTEL AI CACHING
- **Rule**: Hash all user queries. Store responses in RTDB `ai_cache/{hash}`.
- **Bypass**: Check cache BEFORE calling Gemini API. Reduces token cost by ~40% for common queries.

## 3. ASSET CULLING
- **Rule**: Max image size 1MB (Compress on client).
- **Rule**: Enforce 60s Reel limit on client side BEFORE upload.
- **Reason**: Prevents Spark plan storage timeouts and Blaze plan bandwidth spikes.