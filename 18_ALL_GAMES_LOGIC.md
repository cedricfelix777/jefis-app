# 18 | Gaming Zone: RTDB & Multiplayer Logic

All games in the Jefis Arena utilize the **Realtime Database (RTDB) Pulse** for zero-latency turn-based state synchronization.

## 1. TACTICAL CHECKERS
- **Logic**: Mandatory jumps enforced. Kings have flying diagonal moves.
- **Sync**: `/games/checkers/{room}/board` (8x8 List).
- **Multiplayer**: 1v1 Duo Duel.
- **Chat**: Integrated Tactical Comms node.
- **Offline**: Play vs Estel AI (Level 1-30). Results cached locally.

## 2. LAST CARD DUEL
- **Logic**: Suit/Rank matching. Action cards: 2 (+2), 7 (Skip), 8 (Reverse), J (Wild), Joker (+5).
- **Sync**: `/games/lastcard/{room}/gameState` (JSON Stack).
- **Penalty Pulse**: Stacked draws must be taken instantly by the target node.
- **Chat**: Emoji reactions + Text channel.

## 3. CIRCUIT CONNECT
- **Logic**: Procedural grid rotation. Source-to-Sink path completion required via BFS algorithm.
- **Sync**: `/games/circuit/{room}/grid`.
- **Duo Duel**: Speed-run mode. First node to connect the sink wins the XP pulse.

## 4. RECALL RACE
- **Logic**: Sequential master. Memory length increments per round.
- **Multiplayer**: Simultaneous play. Player with the longest survived sequence wins.

## 5. X AND O DUEL (TIC-TAC-TOE)
- **Logic**: Standard 3x3 grid. 10s tactical timer per turn.
- **Sync**: `/games/tictactoe/{room}/board`.

## 6. SWAP PUZZLE
- **Logic**: Grid segments restoration. Swap tiles to reconstruct Jefis brand nodes.

## HARDWARE RECOVERY PROTOCOL:
- Navigation away from any game MUST trigger `onValue.cancel()` and kill all active interval nodes.
- Unmount all Canvas/WebGL viewports to preserve RAM for the main Marketplace thread.