# 18 | Gaming Zone: RTDB Logic

All games utilize RTDB Pulse for zero-latency turn-based state sync.

## 1. TACTICAL CHECKERS
- **Logic**: Mandatory jumps enforced. Kings have flying diagonal moves.
- **Sync**: `/games/checkers/{room}/board`.
- **Victory**: Capture all nodes or block all movement coordinates.

## 2. LAST CARD DUEL
- **Logic**: Suit/Rank matching. Power cards: 2 (+2), 7 (Skip), 8 (Reverse), J (Wild).
- **Sync**: `/games/lastcard/{room}/gameState`.
- **Rule**: Mandatory "Last Card" call pulse when 1 card remains.

## 3. CIRCUIT CONNECT
- **Logic**: Procedural grid generation. BFS/DFS algorithm for connectivity check.
- **Visual**: Tiles rotate on tap; Source-to-Sink path completion required.

## 4. RECALL RACE
- **Logic**: Sequential flash master. Flash array length increments per level.
- **Input**: Buffering sequence check against the goal array.

## HARDWARE RECOVERY:
- Navigation away from any game MUST trigger `onValue.cancel()` and kill all active interval nodes.