# 18 | Gaming Zone: RTDB Logic

## 1. TACTICAL CHECKERS
- **Node**: `/games/checkers/{room}`
- **Logic**: Mandatory jumps enforced. Kings have flying diagonal moves.

## 2. LAST CARD DUEL
- **Node**: `/games/lastcard/{room}`
- **Logic**: Suit/Rank matching. Power cards: 2 (+2), 7 (Skip), 8 (Reverse), J (Wild).

## 3. CIRCUIT CONNECT
- **Logic**: Local procedural grid. BFS/DFS algorithm for connectivity check.

## 4. RECALL RACE
- **Logic**: Sequential flash array master. Velocity increments per level.