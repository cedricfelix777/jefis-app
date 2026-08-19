# 11 | Free Tier Bypass & Cost Optimization

## 1. RTDB SHARDING
- **Rule**: Store ALL likes, views, and auction bids in RTDB.
- **Bypass**: Reduces Firestore write costs by 95%.

## 2. ESTEL CACHING
- **Rule**: Cache AI responses in RTDB based on query hash.
- **Bypass**: Reduces Gemini token consumption by 40%.

## 3. TTL (TIME TO LIVE)
- **Rule**: Enforce 24h expiry for Stories and 72h for Job Postings.
- **Bypass**: Keeps database footprint minimal and queries fast.

## 4. CLIENT COMPRESSION
- **Rule**: Max upload size 1MB.
- **Bypass**: Prevents storage limit breaches.