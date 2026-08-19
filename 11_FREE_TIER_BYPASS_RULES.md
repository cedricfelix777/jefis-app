# 11 | Free Tier Bypass & Cost Optimization

## 1. RTDB SHARDING
- **Rule**: Store ALL interaction counters (likes, views, comments) in RTDB.
- **Bypass**: Reduces Firestore write operations by ~95% during viral pulses.

## 2. ESTEL CACHING
- **Rule**: Cache AI responses in RTDB based on query hash.
- **Bypass**: Reduces Gemini token consumption by 40% for frequent community questions.

## 3. TTL (TIME TO LIVE)
- **Rule**: Enforce 24h expiry for Stories and 72h for Job Postings.
- **Bypass**: Maintains sub-100ms query latency and keeps database footprint minimal.

## 4. CLIENT-SIDE COMPRESSION
- **Rule**: Max upload size 1MB for images, 100MB for video (transcoded).
- **Bypass**: Prevents Storage bandwidth spikes and maintains 60FPS feed performance.

## 5. BATCHED VIEWS
- **Rule**: Queue view counts locally and flush to Firestore every 30s.
- **Bypass**: Condenses thousands of writes into single atomic pulses.