# 18 | Gaming Zone: Exhaustive Logic & RTDB Schemas

All 6 Jefis games utilize the **Realtime Database (RTDB) Pulse** for zero-latency state synchronization.

## 1. TACTICAL CHECKERS
- **Inside the Node**: 8x8 list-based board state, King promotion logic, and mandatory jump enforcement.
- **Duo Duel Logic**: 
  - Host creates room -> RTDB `/games/checkers/{code}` initialized.
  - Player 2 joins -> Status shifts from `waiting` to `playing`.
- **RTDB Schema**: `{ board: [], turn: uid, status: 'playing', lastMove: { from, to, cap } }`.
- **Tactical Comms**: Integrated `GameChat` for real-time strategy trash-talk.

## 2. LAST CARD DUEL
- **Inside the Node**: 54-card deck (including 2 Jokers), penalty stack (+2, +5), and suit-matching logic.
- **Multiplayer Pulse**: Real-time stack sync. Every card play triggers a `penaltyStack` update or a `direction` reverse.
- **RTDB Schema**: `{ deck: [], hands: { uid: [] }, topCard: {}, penalty: 0, direction: 1 }`.
- **Rule Enforcement**: Mandatory "Last Card" button must be tapped when hand count == 1.

## 3. CIRCUIT CONNECT
- **Inside the Node**: Procedural grid generation based on `levelId`. BFS algorithm calculates path from Source to Sink.
- **Solo Mode**: Level-based progression (1-30). Time-limit increases difficulty.
- **Duo Speed-Run**: First player to complete 5 grids wins the XP pulse.

## 4. RECALL RACE
- **Inside the Node**: Sequence buffering. Grid tiles flash in increasing patterns.
- **Logic**: User must match the array of flashed IDs within a 10s countdown.
- **Progress**: Sequence length increments +1 every round.

## 5. X AND O DUEL (TIC-TAC-TOE)
- **Inside the Node**: Standard 3x3 tactical grid.
- **Handshake**: Direct RTDB invite or Global Matchmaking.
- **Turn Timer**: 10-second "Neural Clock" enforced per turn to maintain velocity.

## 6. SWAP PUZZLE
- **Inside the Node**: Image-segment reconstruction. 
- **Mechanic**: 
  - Level 1-25: Swap two tiles to fix the grid.
  - Level 26-50: Rotate tiles to restore visual alignment.

## GLOBAL GAME PROTOCOLS:
- **GameChat**: Active in all multiplayer sessions. purging messages upon `room.status == 'finished'`.
- **Offline Rule**: Solo campaigns (Checkers AI, Circuit, Swap) store progress in `localStorage` and sync to Firestore `gameProgress` only when network is restored.
- **Hardware Recovery**: `onValue.cancel()` triggered on page exit; Canvas WebGL viewports unmounted immediately.