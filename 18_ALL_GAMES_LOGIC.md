# 18 | Gaming Zone: RTDB Logic

All games utilize RTDB Pulse for zero-latency turn-based state sync.

## 1. TACTICAL CHECKERS
- **Logic**: Mandatory jumps enforced. Kings have flying diagonal moves.
- **Sync**: `/games/checkers/{room}/board` (8x8 List).

## 2. LAST CARD DUEL
- **Logic**: Suit/Rank matching. Action cards: 2 (+2), 7 (Skip), 8 (Reverse), J (Wild).
- **Sync**: `/games/lastcard/{room}/gameState`.

## 3. CIRCUIT CONNECT
- **Logic**: Procedural grid rotation. Source-to-Sink path completion required.
- **Engine**: BFS/DFS algorithm for connectivity validation.

## 4. RECALL RACE
- **Logic**: Sequential flash master. Sequences length increments per round.
- **Input**: Buffering sequence check against the goal array.

## 5. X AND O DUEL (TIC-TAC-TOE)
- **Logic**: Standard 3x3 grid. 10s tactical timer per turn.
- **Sync**: `/games/tictactoe/{room}/board`.

## 6. SWAP PUZZLE
- **Logic**: Grid segments restoration. Swap tiles to reconstruct visual nodes.

## HARDWARE RECOVERY:
- Navigation away from any game MUST trigger `onValue.cancel()` and kill all active interval nodes.