# 03 | Navigation Flow and Parameters

## 1. PRIMARY ROUTES (BottomNav)
- `/market`: Root hub. Params: `category` (String), `city` (String)
- `/reels`: Full-screen feed. Params: `id` (String, anchor)
- `/socialize`: Community hub. Params: `tab` ('discovery' | 'community')
- `/messages`: Inbox. Params: `filter` ('direct' | 'groups' | 'calls')

## 2. SECONDARY ROUTES (Push/Modal)
- `/phones/[id]`: Product Detail. Pass `listingId`
- `/profile/[userId]`: Member Identity. Pass `targetUserId`
- `/gaming/[gameId]/[roomCode]`: RTDB Game Node. Pass `roomCode`
- `/lifestyle/[tool]`: (Budget | Scheduler | Notes | Plans)

## 3. URL SCHEMES & DEEP LINKS
- `jefis_node://{geohash}/{id}`: GIS-QR scan target
- `jefis_app://verify-email/{userId}`: Auth verify target
- `jefis_app://chat/{chatId}`: Direct message deep link

## 4. TRANSITION LOGIC
- **Hub Switches**: Fade (200ms) with state preservation
- **Detail Views**: Slide-from-right (300ms)
- **Publishing**: Slide-from-bottom (400ms sheet)