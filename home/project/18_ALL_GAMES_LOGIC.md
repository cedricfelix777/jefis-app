# 18 | Gaming Zone: Exhaustive Logic & RTDB Schemas

All Jefis games utilize **Realtime Database (RTDB) Pulse** for zero-latency state synchronization.

## 1. TACTICAL CHECKERS
- **Logic**: 8x8 list-based board state. King promotion at row 0/7. **Mandatory Jump** enforcement.
- **Duo Duel**: Player 1 (Red) vs Player 2 (Amber). Turn state: `uid`.
- **RTDB Schema**: `/games/checkers/{room}` -> `{ board: [], turn: uid, status: 'playing', lastMove: { from, to, captured } }`.
- **Mastery**: 30 levels of solo campaign stored in `localStorage`; syncs to Firestore on reaching Tier milestones.

## 2. LAST CARD DUEL
- **Logic**: 54-card deck (incl. 2 Jokers). Penalty stacking (+2, +5). Jack wildcard (changes suit).
- **Multiplayer**: 2-4 players per seat. Direction: `1` (Clockwise) | `-1` (Anti).
- **RTDB Schema**: `/games/lastcard/{room}` -> `{ deck: [], hands: { uid: [] }, topCard: {}, penalty: 0, direction: 1, currentSuit: 'S' }`.
- **Rule**: Must call "Last Card" before playing second-to-last card or face +2 penalty.

## 3. CIRCUIT CONNECT
- **Logic**: Pathfinding puzzle. Link Source node to Sink node by rotating tiles. Connectivity checked via BFS algorithm.
- **Solo Mode**: 30 procedurally generated levels with increasing tile complexity.
- **Duo Duel**: Speed-run race. First to solve 5 unique grids wins the XP pulse.
- **RTDB Schema**: `/games/circuit/{room}/players/{uid}` -> `{ currentGrid: 1, solveTime: timestamp }`.

## 4. RECALL RACE (SEQUENCE)
- **Logic**: Grid tiles (4x4) flash in randomized patterns. User must repeat sequence.
- **Difficulty**: Sequence length `L = Round + 4`. Flash speed `S = 1000ms - (Round * 50ms)`.
- **Multiplayer**: Elimination mode. Last user to maintain sequence without mistake wins.

## 5. X AND O DUEL (TIC-TAC-TOE)
- **Logic**: 3x3 tactical grid. **Neural Clock**: 10s per turn to prevent stalling.
- **RTDB Schema**: `/games/tictactoe/{room}` -> `{ board: [9], turn: uid, status: 'playing' }`.

## 6. SWAP PUZZLE
- **Logic**: Image reconstruction. 
  - **Levels 1-25**: Position swap (Tap two tiles to switch).
  - **Levels 26-50**: Tile rotation (Tap to rotate 90 deg).
- **Engine**: Fabric.js for sub-pixel image segmentation.

## GLOBAL PROTOCOLS:
- **GameChat**: Active in all multiplayer sessions. Ephemeral message queue.
- **Hardware Recovery**: Canvas viewports, animation intervals, and RTDB listeners are **explicitly destroyed** on page exit.
- **XP Pulse**: Wins award XP stored in Firestore `gameStats` node, unlocking higher tier visual skins and badges.
- **Offline Rule**: Solo levels are playable offline; progress is archived to `IndexedDB` and flushed to Cloud upon reconnection.