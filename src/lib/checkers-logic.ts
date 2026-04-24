
/**
 * @fileOverview Core logic for Checkers (Draughts).
 * Handles move validation, forced jumps, multi-jumps, and King promotion.
 */

export type Player = 1 | 2; // 1: Red/Dark, 2: White/Light
export type PieceType = 1 | 2 | 3 | 4; // 1: P1, 2: P2, 3: King1, 4: King2
export type Board = (PieceType | null)[];

export interface Move {
    from: number;
    to: number;
    captured?: number;
}

export const BOARD_SIZE = 8;

/**
 * Initializes the board with pieces in starting positions.
 */
export function initializeBoard(): Board {
    const board: Board = Array(64).fill(null);
    for (let i = 0; i < 64; i++) {
        const row = Math.floor(i / 8);
        const col = i % 8;
        if ((row + col) % 2 !== 0) {
            if (row < 3) board[i] = 2; // Player 2 (Top)
            else if (row > 4) board[i] = 1; // Player 1 (Bottom)
        }
    }
    return board;
}

/**
 * Gets the row and column of an index.
 */
export function getPos(index: number) {
    return { r: Math.floor(index / 8), c: index % 8 };
}

/**
 * Checks if a player has any jumps available.
 */
export function hasJumpsAvailable(board: Board, player: Player): boolean {
    for (let i = 0; i < 64; i++) {
        if (board[i] && getPieceOwner(board[i]!) === player) {
            if (getValidJumps(board, i).length > 0) return true;
        }
    }
    return false;
}

/**
 * Gets the owner of a piece type.
 */
export function getPieceOwner(piece: PieceType): Player {
    return (piece === 1 || piece === 3) ? 1 : 2;
}

/**
 * Gets all valid moves (simple or jumps) for a piece.
 */
export function getValidMovesForPiece(board: Board, index: number, mustJump: boolean): Move[] {
    const jumps = getValidJumps(board, index);
    if (jumps.length > 0) return jumps;
    if (mustJump) return []; // If forced to jump, simple moves are invalid
    return getSimpleMoves(board, index);
}

/**
 * Gets simple diagonal moves.
 */
function getSimpleMoves(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const { r, c } = getPos(index);
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const moves: Move[] = [];

    const directions = [];
    if (owner === 1 || isKing) directions.push({ dr: -1, dc: -1 }, { dr: -1, dc: 1 });
    if (owner === 2 || isKing) directions.push({ dr: 1, dc: -1 }, { dr: 1, dc: 1 });

    for (const { dr, dc } of directions) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const targetIdx = nr * 8 + nc;
            if (board[targetIdx] === null) {
                moves.push({ from: index, to: targetIdx });
            }
        }
    }
    return moves;
}

/**
 * Gets jump moves.
 */
export function getValidJumps(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];

    const { r, c } = getPos(index);
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const jumps: Move[] = [];

    const directions = [];
    if (owner === 1 || isKing) directions.push({ dr: -1, dc: -1 }, { dr: -1, dc: 1 });
    if (owner === 2 || isKing) directions.push({ dr: 1, dc: -1 }, { dr: 1, dc: 1 });

    for (const { dr, dc } of directions) {
        const midR = r + dr;
        const midC = c + dc;
        const endR = r + dr * 2;
        const endC = c + dc * 2;

        if (endR >= 0 && endR < 8 && endC >= 0 && endC < 8) {
            const midIdx = midR * 8 + midC;
            const endIdx = endR * 8 + endC;
            const midPiece = board[midIdx];

            if (midPiece && getPieceOwner(midPiece) !== owner && board[endIdx] === null) {
                jumps.push({ from: index, to: endIdx, captured: midIdx });
            }
        }
    }
    return jumps;
}

/**
 * Applies a move and returns the new board and if a promotion occurred.
 */
export function applyMove(board: Board, move: Move): { newBoard: Board, promoted: boolean } {
    const newBoard = [...board];
    const piece = newBoard[move.from]!;
    
    newBoard[move.to] = piece;
    newBoard[move.from] = null;

    if (move.captured !== undefined) {
        newBoard[move.captured] = null;
    }

    // King Promotion
    const { r } = getPos(move.to);
    let promoted = false;
    if (piece === 1 && r === 0) {
        newBoard[move.to] = 3;
        promoted = true;
    } else if (piece === 2 && r === 7) {
        newBoard[move.to] = 4;
        promoted = true;
    }

    return { newBoard, promoted };
}
