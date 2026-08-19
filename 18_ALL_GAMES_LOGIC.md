# 18 | Gaming Zone: RTDB Logic

All games utilize RTDB Pulse for zero-latency turn-based state sync.

## 1. TACTICAL CHECKERS
- **Board**: 8x8 List in RTDB. 1: P1, 2: P2, 3: P1 King, 4: P2 King.
- **Logic**: Mandatory jumps enforced. Kings have flying diagonal moves.
- **Sync**: `/games/checkers/{room}/board`.
- **Victory**: Capture all nodes or block all movement coordinates.

## 2. LAST CARD DUEL
- **Deck**: 54 cards (incl. 2 Jokers).
- **Power Cards**: 2 (+2), 7 (Skip), 8 (Reverse), J (Wild), Joker (+5).
- **Logic**: Suit/Rank matching. Mandatory "Last Card" call pulse.
- **Sync**: `/games/lastcard/{room}/gameState`.

## 3. CIRCUIT CONNECT
- **Grid**: Procedural 4x4 to 6x6 generation. BFS/DFS algorithm for connectivity.
- **Visual**: Tiles rotate 90° on tap. Source-to-Sink path completion required.
- **Timer**: 60s - 180s depending on complexity.

## 4. RECALL RACE
- **Logic**: Sequential flash master. Sequence length increments per round.
- **Input**: Buffering sequence check against the goal array.
- **Difficulty**: Flash speed increases from 1000ms to 200ms.

## 5. X AND O DUEL (TIC-TAC-TOE)
- **Logic**: Standard 3x3 grid.
- **Sync**: `/games/tictactoe/{room}/board`.
- **Anti-Stall**: 10s tactical timer per turn; auto-forfeit on timeout.

## 6. SWAP PUZZLE
- **Grid**: 3x3 to 5x5 image segments.
- **Mechanic**: Swap two tiles to reconstruct the ecosystem visual.
- **Sync**: Local session logic with final XP sync to Firestore.

## HARDWARE RECOVERY:
- Navigation away from any game MUST trigger `onValue.cancel()` and kill all active interval nodes. Clear all canvas memory.