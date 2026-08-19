# 11 | Free Tier Bypass & Cost Optimization

## 1. REAL-TIME PULSE (RTDB)
- **Rule**: Use RTDB for ALL counters (Likes, Views, CommentsCount).
- **Reason**: Firestore writes are expensive. RTDB writes are negligible.
- **Bypass**: Periodically batch-flush RTDB totals to Firestore via a scheduled Cloud Function for permanent archival.

## 2. ESTEL AI CACHING
- **Rule**: Hash all user queries on the client side. Check RTDB `ai_cache/{hash}` before calling Gemini.
- **Bypass**: Reduces token cost by ~40% for common queries (e.g., "Show me iPhones").

## 3. ASSET CULLING (Hardware Savings)
- **Rule**: Max image size 1MB (Compress on client via custom action).
- **Rule**: Enforce 60s Reel limit on client side BEFORE upload.
- **Reason**: Prevents Spark plan storage timeouts and Blaze plan bandwidth spikes.

## 4. COMPONENT ABSTRACTION
- **Rule**: Use Component-level "Visibility Guard" instead of Page-level.
- **Protocol**: Only fetch Firestore docs for components currently in view. Improves "Initial Paint" and reduces redundant reads.