// Basic Strategy Engine for Blackjack
// Supports configurable rules: decks, S17/H17, DAS, surrender, RSA

export const Action = {
  HIT: 'H',
  STAND: 'S',
  DOUBLE: 'D',
  DOUBLE_HIT: 'Dh', // Double if allowed, otherwise Hit
  DOUBLE_STAND: 'Ds', // Double if allowed, otherwise Stand
  SPLIT: 'P',
  SPLIT_DAS: 'P', // Split only if DAS allowed
  SURRENDER: 'R',
  SURRENDER_HIT: 'Rh', // Surrender if allowed, otherwise Hit
  SURRENDER_STAND: 'Rs', // Surrender if allowed, otherwise Stand
};

const STRATEGY = {
  // Hard totals (no Ace counted as 11)
  hard: {
    // Dealer upcard: 2-10, A (index 0-9)
    17: ['S','S','S','S','S','S','S','S','S','S'],
    16: ['S','S','S','S','S','H','H','R','R','R'], // Rh/Rs handled by rules
    15: ['S','S','S','S','S','H','H','H','R','H'],
    14: ['S','S','S','S','S','H','H','H','H','H'],
    13: ['S','S','S','S','S','H','H','H','H','H'],
    12: ['H','H','S','S','S','H','H','H','H','H'],
    11: ['Dh','Dh','Dh','Dh','Dh','Dh','Dh','Dh','Dh','Dh'],
    10: ['Dh','Dh','Dh','Dh','Dh','Dh','Dh','Dh','H','H'],
    9:  ['H','Dh','Dh','Dh','Dh','H','H','H','H','H'],
    8:  ['H','H','H','H','H','H','H','H','H','H'],
    7:  ['H','H','H','H','H','H','H','H','H','H'],
    6:  ['H','H','H','H','H','H','H','H','H','H'],
    5:  ['H','H','H','H','H','H','H','H','H','H'],
    4:  ['H','H','H','H','H','H','H','H','H','H'],
  },

  // Soft totals (Ace counted as 11)
  soft: {
    // A,2 through A,9 (13-20), A,A handled in splits
    20: ['S','S','S','S','S','S','S','S','S','S'], // A,9
    19: ['S','S','S','S','S','S','S','S','S','S'], // A,8 - sometimes Ds vs 6
    18: ['S','Ds','Ds','Ds','Ds','S','S','H','H','H'], // A,7
    17: ['H','Dh','Dh','Dh','Dh','H','H','H','H','H'], // A,6
    16: ['H','H','Dh','Dh','Dh','H','H','H','H','H'], // A,5
    15: ['H','H','Dh','Dh','Dh','H','H','H','H','H'], // A,4
    14: ['H','H','H','Dh','Dh','H','H','H','H','H'], // A,3
    13: ['H','H','H','Dh','Dh','H','H','H','H','H'], // A,2
  },

  // Splits (pairs)
  splits: {
    'A':  ['P','P','P','P','P','P','P','P','P','P'],
    '10': ['S','S','S','S','S','S','S','S','S','S'],
    '9':  ['P','P','P','P','P','S','P','P','S','S'],
    '8':  ['P','P','P','P','P','P','P','P','P','P'],
    '7':  ['P','P','P','P','P','P','H','H','H','H'],
    '6':  ['P','P','P','P','P','H','H','H','H','H'], // P if DAS else H
    '5':  ['Dh','Dh','Dh','Dh','Dh','Dh','Dh','Dh','H','H'],
    '4':  ['H','H','H','P','P','H','H','H','H','H'], // P only if DAS vs 5,6
    '3':  ['P','P','P','P','P','P','H','H','H','H'], // P if DAS vs 2-7
    '2':  ['P','P','P','P','P','P','H','H','H','H'], // P if DAS vs 2-7
  },

  // Surrender (late surrender)
  // Only for hard 14-16 vs 9,10,A and hard 17 vs A (rare)
  surrender: {
    17: ['','','','','','','','','','Rs'], // vs A only
    16: ['','','','','','','','Rh','Rh','Rh'], // vs 9,10,A
    15: ['','','','','','','','','Rh',''], // vs 10
    14: ['','','','','','','','','',''], // sometimes vs 10 in some rules
  },
};

export function getDealerIndex(upcard) {
  // 2-10 -> 0-8, A -> 9
  if (upcard === 'A') return 9;
  const val = parseInt(upcard, 10);
  if (val >= 2 && val <= 10) return val - 2;
  return -1;
}

export function getHardAction(total, dealerUpcard, rules) {
  const idx = getDealerIndex(dealerUpcard);
  if (idx < 0) return Action.HIT;

  const row = STRATEGY.hard[total];
  if (!row) return total >= 17 ? Action.STAND : Action.HIT;

  let action = row[idx];

  // Apply rule modifications
  if (action === 'Dh' || action === 'Ds') {
    // Can't double after split usually, but for hard totals it's fine
    // Dh = Double if allowed, else Hit
    // Ds = Double if allowed, else Stand
    return rules.doubleAllowed ? action : (action === 'Dh' ? Action.HIT : Action.STAND);
  }

  if (action === 'R' || action === 'Rh' || action === 'Rs') {
    if (!rules.surrenderAllowed) {
      return action === 'Rh' ? Action.HIT : (action === 'Rs' ? Action.STAND : Action.HIT);
    }
    return Action.SURRENDER;
  }

  return action;
}

export function getSoftAction(total, dealerUpcard, rules) {
  const idx = getDealerIndex(dealerUpcard);
  if (idx < 0) return Action.HIT;

  const row = STRATEGY.soft[total];
  if (!row) return Action.STAND;

  let action = row[idx];

  if (action === 'Dh' || action === 'Ds') {
    return rules.doubleAllowed ? action : (action === 'Dh' ? Action.HIT : Action.STAND);
  }

  return action;
}

export function getSplitAction(pair, dealerUpcard, rules) {
  const idx = getDealerIndex(dealerUpcard);
  if (idx < 0) return Action.HIT;

  const row = STRATEGY.splits[pair];
  if (!row) return Action.HIT;

  let action = row[idx];

  // DAS modifications
  if (pair === '4' || pair === '3' || pair === '2' || pair === '6') {
    if (action === 'P' && !rules.dasAllowed) {
      // Check specific cases
      if (pair === '4') return (idx >= 3 && idx <= 4) ? Action.HIT : Action.HIT; // Only split 4s vs 5,6 with DAS
      if (pair === '3' || pair === '2') return (idx >= 0 && idx <= 5) ? Action.HIT : Action.HIT; // Split 2,3 vs 2-7 with DAS
      if (pair === '6') return (idx >= 0 && idx <= 5) ? Action.HIT : Action.HIT; // Split 6s vs 2-6 with DAS
    }
  }

  // Never split 10s, 5s (double instead)
  if (pair === '10') return Action.STAND;
  if (pair === '5') return getHardAction(10, dealerUpcard, rules); // Treat as hard 10

  return action;
}

export function getSurrenderAction(total, dealerUpcard, rules) {
  if (!rules.surrenderAllowed) return null;

  const idx = getDealerIndex(dealerUpcard);
  if (idx < 0) return null;

  const row = STRATEGY.surrender[total];
  if (!row) return null;

  const action = row[idx];
  if (!action || action === '') return null;

  return Action.SURRENDER;
}

// Main decision function
export function getBestAction(playerCards, dealerUpcard, rules = {}) {
  const defaultRules = {
    decks: 6,
    s17: true,        // Dealer stands on soft 17
    dasAllowed: true, // Double after split
    surrenderAllowed: true, // Late surrender
    rsaAllowed: true, // Resplit aces
    doubleAllowed: true,
  };

  const r = { ...defaultRules, ...rules };

  // Check for pair (split opportunity)
  if (playerCards.length === 2 && playerCards[0].rank === playerCards[1].rank) {
    const pairRank = playerCards[0].rank;
    if (pairRank === 'A') return { action: Action.SPLIT, type: 'split', detail: 'A,A' };
    if (['10','J','Q','K'].includes(pairRank)) return { action: Action.STAND, type: 'split', detail: '10,10' };
    return { action: getSplitAction(pairRank, dealerUpcard, r), type: 'split', detail: `${pairRank},${pairRank}` };
  }

  // Calculate hand value
  let total = 0;
  let softAceCount = 0;

  for (const card of playerCards) {
    if (card.rank === 'A') {
      total += 11;
      softAceCount++;
    } else if (['J','Q','K'].includes(card.rank)) {
      total += 10;
    } else {
      total += parseInt(card.rank, 10);
    }
  }

  // Adjust for soft aces
  while (total > 21 && softAceCount > 0) {
    total -= 10;
    softAceCount--;
  }

  const isSoft = softAceCount > 0;

  // Check surrender first (only on initial 2 cards)
  if (playerCards.length === 2 && r.surrenderAllowed) {
    const surrenderAction = getSurrenderAction(total, dealerUpcard, r);
    if (surrenderAction) {
      return { action: surrenderAction, type: 'surrender', detail: `Hard ${total}` };
    }
  }

  if (isSoft) {
    const action = getSoftAction(total, dealerUpcard, r);
    return { action, type: 'soft', detail: `Soft ${total}` };
  } else {
    const action = getHardAction(total, dealerUpcard, r);
    return { action, type: 'hard', detail: `Hard ${total}` };
  }
}

export function actionToText(action, rules = {}) {
  const map = {
    [Action.HIT]: 'Pedir',
    [Action.STAND]: 'Plantarse',
    [Action.DOUBLE]: 'Doblar',
    [Action.DOUBLE_HIT]: rules.doubleAllowed ? 'Doblar' : 'Pedir',
    [Action.DOUBLE_STAND]: rules.doubleAllowed ? 'Doblar' : 'Plantarse',
    [Action.SPLIT]: 'Dividir',
    [Action.SURRENDER]: 'Rendirse',
    [Action.SURRENDER_HIT]: rules.surrenderAllowed ? 'Rendirse' : 'Pedir',
    [Action.SURRENDER_STAND]: rules.surrenderAllowed ? 'Rendirse' : 'Plantarse',
  };
  return map[action] || action;
}

export function actionToSymbol(action) {
  const map = {
    [Action.HIT]: 'H',
    [Action.STAND]: 'S',
    [Action.DOUBLE]: 'D',
    [Action.DOUBLE_HIT]: 'Dh',
    [Action.DOUBLE_STAND]: 'Ds',
    [Action.SPLIT]: 'P',
    [Action.SURRENDER]: 'R',
    [Action.SURRENDER_HIT]: 'Rh',
    [Action.SURRENDER_STAND]: 'Rs',
  };
  return map[action] || action;
}