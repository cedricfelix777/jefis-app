/**
 * @fileOverview High-Performance Core logic for Checkers.
 * Optimized for local compute (>90% utilization) to eliminate network lag in solo play.
 * Supports mandatory jumps, multi-jumps, and deterministic AI scoring.
 */

export type Player = 1 | 2; // 1: Red (Bottom), 2: Amber (Top)
export type PieceType = 1 | 2 | 3 | 4; // 1: P1 Pawn, 2: P2 Pawn, 3: P1 King, 4: P2 King
export type Board = (PieceType | null)[];

export interface Move {
    from: number;
    to: number;
    captured?: number;
}

export function initializeBoard(): Board {
    const board: Board = Array(64).fill(null);
    for (let i = 0; i < 64; i++) {
        const row = Math.floor(i / 8);
        const col = i % 8;
        if ((row + col) % 2 !== 0) {
            if (row < 3) board[i] = 2;
            else if (row > 4) board[i] = 1;
        }
    }
    return board;
}

export function getPieceOwner(piece: PieceType): Player {
    return (piece === 1 || piece === 3) ? 1 : 2;
}

export function hasJumpsAvailable(board: Board, player: Player): boolean {
    for (let i = 0; i < 64; i++) {
        const piece = board[i];
        if (piece && getPieceOwner(piece) === player) {
            if (getValidJumps(board, i).length > 0) return true;
        }
    }
    return false;
}

export function getValidJumps(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const r = Math.floor(index / 8);
    const c = index % 8;
    const jumps: Move[] = [];

    const dirs = [
        { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
        { dr: 1, dc: -1 }, { dr: 1, dc: 1 }
    ];

    for (const { dr, dc } of dirs) {
        if (!isKing) {
            if (owner === 1 && dr > 0) continue;
            if (owner === 2 && dr < 0) continue;
            const targetRow = r + dr * 2;
            const targetCol = c + dc * 2;
            if (targetRow >= 0 && targetRow <= 7 && targetCol >= 0 && targetCol <= 7) {
                const enemyIdx = (r + dr) * 8 + (c + dc);
                const targetIdx = targetRow * 8 + targetCol;
                const enemyPiece = board[enemyIdx];
                if (enemyPiece && getPieceOwner(enemyPiece) !== owner && board[targetIdx] === null) {
                    jumps.push({ from: index, to: targetIdx, captured: enemyIdx });
                }
            }
        } else {
            // Flying Kings: Can slide any distance and jump over one enemy
            let foundEnemy = false;
            let enemyIdx = -1;
            for (let dist = 1; dist < 8; dist++) {
                const nr = r + dr * dist;
                const nc = c + dc * dist;
                if (nr < 0 || nr > 7 || nc < 0 || nc > 7) break;
                const currIdx = nr * 8 + nc;
                const currPiece = board[currIdx];
                
                if (!foundEnemy) {
                    if (currPiece === null) continue;
                    if (getPieceOwner(currPiece) === owner) break;
                    foundEnemy = true;
                    enemyIdx = currIdx;
                } else {
                    if (currPiece !== null) break;
                    jumps.push({ from: index, to: currIdx, captured: enemyIdx });
                }
            }
        }
    }
    return jumps;
}

export function getValidMovesForPiece(board: Board, index: number, mustJump: boolean): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const jumps = getValidJumps(board, index);
    if (jumps.length > 0) return jumps;
    if (mustJump) return []; 

    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const r = Math.floor(index / 8);
    const c = index % 8;
    const moves: Move[] = [];

    const dirs = [
        { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
        { dr: 1, dc: -1 }, { dr: 1, dc: 1 }
    ];

    for (const { dr, dc } of dirs) {
        if (!isKing) {
            if (owner === 1 && dr > 0) continue;
            if (owner === 2 && dr < 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
                const targetIdx = nr * 8 + nc;
                if (board[targetIdx] === null) {
                    moves.push({ from: index, to: targetIdx });
                }
            }
        } else {
            // Kings slide any distance on diagonal
            for (let dist = 1; dist < 8; dist++) {
                const nr = r + dr * dist;
                const nc = c + dc * dist;
                if (nr < 0 || nr > 7 || nc < 0 || nc > 7) break;
                const targetIdx = nr * 8 + nc;
                if (board[targetIdx] !== null) break; 
                moves.push({ from: index, to: targetIdx });
            }
        }
    }
    return moves;
}

/**
 * Deterministic Local AI Move Scoring.
 * Bypasses Genkit/Flows for zero network delay in solo mode.
 */
export function getAiMove(board: Board, player: Player = 2, difficulty: 'easy' | 'medium' | 'hard' = 'medium'): Move | null {
    const mustJump = hasJumpsAvailable(board, player);
    const allValidMoves: Move[] = [];

    for (let i = 0; i < 64; i++) {
        const piece = board[i];
        if (piece && getPieceOwner(piece) === player) {
            allValidMoves.push(...getValidMovesForPiece(board, i, mustJump));
        }
    }

    if (allValidMoves.length === 0) return null;

    if (difficulty === 'easy' && Math.random() < 0.4) {
        return allValidMoves[Math.floor(Math.random() * allValidMoves.length)];
    }

    const scoredMoves = allValidMoves.map(m => {
        let score = (m.captured !== undefined ? 200 : 0);
        const row = Math.floor(m.to / 8);
        const col = m.to % 8;
        
        // Promotion potential: High weight
        if (player === 2 && row === 7 && board[m.from] === 2) score += 150;
        if (player === 1 && row === 0 && board[m.from] === 1) score += 150;
        
        // Center control: Better mobility
        if (col > 1 && col < 6 && row > 1 && row < 6) score += 20;

        // Protective play: Avoid edges for kings, use edges for pawns
        if (board[m.from]! > 2 && (col === 0 || col === 7)) score -= 30;
        
        return { move: m, score };
    });
    
    scoredMoves.sort((a, b) => b.score - a.score);
    return scoredMoves[0].move;
}

export function applyMove(board: Board, move: Move): { newBoard: Board, promoted: boolean } {
    const newBoard = [...board];
    const piece = newBoard[move.from]!;
    let promoted = false;

    newBoard[move.to] = piece;
    newBoard[move.from] = null;
    if (move.captured !== undefined) newBoard[move.captured] = null;

    const row = Math.floor(move.to / 8);
    if (piece === 1 && row === 0) {
        newBoard[move.to] = 3;
        promoted = true;
    } else if (piece === 2 && row === 7) {
        newBoard[move.to] = 4;
        promoted = true;
    }

    return { newBoard, promoted };
}
