# 20 | Feed Logic & Ranking System

## 1. MARKETPLACE FEED
- **Ranking**: [Sponsored (Weight 10)] -> [Verified Merchant (Weight 5)] -> [Recency (Weight 2)].
- **Search**: Hybrid. Uses Vector Embedding for intent + Geohash for proximity.

## 2. SOCIAL DISCOVERY
- **Ranking**: [Interests (Weight 8)] -> [Followers (Weight 4)] -> [Trends (Weight 2)].
- **System**: weighted randomization to prevent "Information Silos".

## 3. REELS FEED
- **System**: Sequential buffering. Preloads Next+1 and Next+2 nodes.
- **Cleanup**: Virtualization logic kills video controllers for Index < activeIndex - 1.