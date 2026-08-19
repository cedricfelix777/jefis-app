# 20 | Feed Systems: Ranking & Pagination

## 1. MARKETPLACE
- **Pagination**: limit(24) + Cursor-based `startAfter`.
- **Ranking**: [Sponsored] -> [Featured] -> [Regional Recency].

## 2. REELS
- **Sliding Window**: Active ± 2 nodes hydrated; others unmounted.
- **Trigger**: Double-tap increment on RTDB counter.

## 3. JOBS
- **Firewall**: Query only where `status == active` and `expiresAt > now`.