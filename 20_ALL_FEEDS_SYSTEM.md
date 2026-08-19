# 20 | Feed Systems: Ranking & Pagination

## 1. MARKETPLACE
- **Pagination**: limit(24) + Cursor-based `startAfter`.
- **Ranking**: [Sponsored] -> [Featured] -> [Regional Recency via Geohash].

## 2. REELS
- **Sliding Window**: Active ± 2 nodes hydrated; others unmounted.
- **Optimization**: Strict `preload="none"` for distant nodes.

## 3. SOCIALIZE
- **Ranking**: Weighted by user interests (Score: 10) and following status (Score: 5).
- **Stories**: Ephemeral 24h nodes filtered by Timestamp.now().