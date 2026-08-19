# 18 | Gaming Zone: Exhaustive Logic & RTDB Schemas

All Jefis games utilize **Realtime Database (RTDB) Pulse** for zero-latency state synchronization.

## 1. TACTICAL CHECKERS
- **Logic**: 8x8 list-based board state, King promotion at row 0/7, mandatory jump enforcement.
- **RTDB Schema**: `/games/checkers/{room}` -> `{ board: [], turn: uid, status: 'playing', lastMove: { from, to, cap } }`.
- **Offline Rule**: Local campaign progress stored in `localStorage`; syncs to Firestore on reaching Tier 5 milestone.

## 2. LAST CARD DUEL
- **Logic**: 54-card deck (incl. 2 Jokers), penalty stacking (+2, +5), Jack wildcard, and "Last Card" call requirement.
- **RTDB Schema**: `/games/lastcard/{room}` -> `{ deck: [], hands: { uid: [] }, topCard: {}, penalty: 0, direction: 1 }`.
- **Comms**: Real-time card-play SFX triggered across all nodes via RTDB listener.

## 3. CIRCUIT CONNECT
- **Logic**: Pathfinding puzzle. Link Source to Sink by rotating nodes. Connectivity checked via BFS algorithm.
- **Solo Mode**: 30 procedurally generated levels with increasing tile complexity.
- **Multiplayer**: Speed-run race. First to solve 5 grids wins the XP pulse.

## 4. RECALL RACE
- **Logic**: Sequence buffering. Grid tiles (4x4) flash in increasing randomized patterns.
- **Sequence**: Length increments +1 per round. Match failure results in immediate node termination.

## 5. X AND O DUEL (TIC-TAC-TOE)
- **Logic**: 3x3 tactical grid with a 10s "Neural Clock" per turn to prevent stalling.
- **Handshake**: Direct RTDB invite or Global Matchmaking pulse.

## 6. SWAP PUZZLE
- **Logic**: Visual reconstruction. Levels 1-25: Position swap. Levels 26-50: Tile rotation.
- **Mechanic**: Uses `Fabric.js` for sub-pixel image segmentation and rendering.

## GLOBAL PROTOCOLS:
- **GameChat**: Active in all multiplayer sessions. purging messages upon `room.status == 'finished'`.
- **Hardware Recovery**: Canvas viewports and animation intervals are explicitly destroyed on page exit.
- **XP Pulse**: Wins award XP stored in Firestore `gameStats` node, unlocking higher tier visual skins.