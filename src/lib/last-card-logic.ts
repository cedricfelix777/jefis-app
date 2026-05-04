
export type Suit = 'H' | 'D' | 'C' | 'S' | 'W'; // Hearts, Diamonds, Clubs, Spades, Wild
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'Joker';

export interface Card {
    id: string;
    suit: Suit;
    rank: Rank;
    isAction: boolean;
}

export const SUIT_LABELS: Record<Suit, string> = {
    H: 'Hearts',
    D: 'Diamonds',
    C: 'Clubs',
    S: 'Spades',
    W: 'Wild'
};

export const createDeck = (): Card[] => {
    const suits: Suit[] = ['H', 'D', 'C', 'S'];
    const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck: Card[] = [];

    suits.forEach(suit => {
        ranks.forEach(rank => {
            deck.push({
                id: `${suit}-${rank}-${Math.random().toString(36).substr(2, 5)}`,
                suit,
                rank,
                isAction: ['2', 'J', '7', '8'].includes(rank)
            });
        });
    });

    // Add 2 Jokers for a 54-card deck
    deck.push({ id: `Joker-1-${Math.random()}`, suit: 'W', rank: 'Joker', isAction: true });
    deck.push({ id: `Joker-2-${Math.random()}`, suit: 'W', rank: 'Joker', isAction: true });

    return shuffle(deck);
};

export const shuffle = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const isPlayable = (card: Card, topCard: Card, currentSuit: Suit, penaltyStack: number): boolean => {
    // If there is an active penalty (from 2 or Joker), only matching penalty cards can be played to stack
    if (penaltyStack > 0) {
        if (topCard.rank === '2' && card.rank === '2') return true;
        // Joker cannot be stacked/countered per prompt rules, but 2s can be stacked
        return false;
    }

    // Jack and Joker are always playable (Wilds/Special)
    if (card.rank === 'J' || card.rank === 'Joker') return true;
    
    // Standard matching
    if (card.suit === currentSuit) return true;
    if (card.rank === topCard.rank) return true;

    return false;
};

export const getBotMove = (hand: Card[], topCard: Card, currentSuit: Suit, penaltyStack: number): Card | null => {
    const validMoves = hand.filter(c => isPlayable(c, topCard, currentSuit, penaltyStack));
    if (validMoves.length === 0) return null;

    // AI Strategy: Prioritize high-value action cards if the next player is close to winning
    const actionCards = validMoves.filter(c => c.isAction);
    if (actionCards.length > 0) return actionCards[Math.floor(Math.random() * actionCards.length)];

    return validMoves[0];
};
