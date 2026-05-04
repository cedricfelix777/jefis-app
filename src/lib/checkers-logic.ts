
/**
 * @fileOverview Core logic for Checkers.
 */

export type Player = 1 | 2; // 1: Red (Bottom/Player), 2: Black (Top/AI)
export type PieceType = 1 | 2 | 3 | 4; // 1: P1, 2: P2, 3: K1, 4: K2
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

export function getValidMoves(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const { r, c } = { r: Math.floor(index / 8), c: index % 8 };
    const moves: Move[] = [];

    // Direction vectors
    const dirs = [];
    if (owner === 1 || isKing) dirs.push({ dr: -1, dc: -1 }, { dr: -1, dc: 1 });
    if (owner === 2 || isKing) dirs.push({ dr: 1, dc: -1 }, { dr: 1, dc: 1 });

    for (const { dr, dc } of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;

        const targetIdx = nr * 8 + nc;
        if (board[targetIdx] === null) {
            moves.push({ from: index, to: targetIdx });
        } else if (getPieceOwner(board[targetIdx]!) !== owner) {
            // Jump attempt
            const jr = r + dr * 2;
            const jc = c + dc * 2;
            if (jr >= 0 && jr <= 7 && jc >= 0 && jc <= 7) {
                const jumpIdx = jr * 8 + jc;
                if (board[jumpIdx] === null) {
                    moves.push({ from: index, to: jumpIdx, captured: targetIdx });
                }
            }
        }
    }
    return moves;
}

export function applyMove(board: Board, move: Move): Board {
    const newBoard = [...board];
    const piece = newBoard[move.from]!;
    newBoard[move.to] = piece;
    newBoard[move.from] = null;
    if (move.captured !== undefined) newBoard[move.captured] = null;

    // Promotion
    const row = Math.floor(move.to / 8);
    if (piece === 1 && row === 0) newBoard[move.to] = 3;
    if (piece === 2 && row === 7) newBoard[move.to] = 4;

    return newBoard;
}

export function getAiMove(board: Board): Move | null {
    const allMoves: Move[] = [];
    for (let i = 0; i < 64; i++) {
        if (board[i] && getPieceOwner(board[i]!) === 2) {
            allMoves.push(...getValidMoves(board, i));
        }
    }
    if (allMoves.length === 0) return null;
    
    // Simple heuristic: Prioritize captures
    const captures = allMoves.filter(m => m.captured !== undefined);
    return (captures.length > 0) ? captures[Math.floor(Math.random() * captures.length)] : allMoves[Math.floor(Math.random() * allMoves.length)];
}
