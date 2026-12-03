// Rules configuration and presets

export const RulePresets = {
  'vegas-strip': {
    name: 'Vegas Strip',
    decks: 4,
    s17: true,
    dasAllowed: true,
    surrenderAllowed: true,
    rsaAllowed: true,
    doubleAllowed: true,
    blackjackPays: '3:2',
  },
  'atlantic-city': {
    name: 'Atlantic City',
    decks: 8,
    s17: true,
    dasAllowed: true,
    surrenderAllowed: true,
    rsaAllowed: false,
    doubleAllowed: true,
    blackjackPays: '3:2',
  },
  'european': {
    name: 'European',
    decks: 6,
    s17: true,
    dasAllowed: true,
    surrenderAllowed: false,
    rsaAllowed: false,
    doubleAllowed: true,
    blackjackPays: '3:2',
    noHoleCard: true,
  },
  'single-deck': {
    name: 'Single Deck',
    decks: 1,
    s17: true,
    dasAllowed: true,
    surrenderAllowed: false,
    rsaAllowed: true,
    doubleAllowed: true,
    blackjackPays: '3:2',
  },
  'h17-das': {
    name: 'H17 + DAS (Common)',
    decks: 6,
    s17: false,
    dasAllowed: true,
    surrenderAllowed: true,
    rsaAllowed: true,
    doubleAllowed: true,
    blackjackPays: '3:2',
  },
  'custom': {
    name: 'Personalizado',
    decks: 6,
    s17: true,
    dasAllowed: true,
    surrenderAllowed: true,
    rsaAllowed: true,
    doubleAllowed: true,
    blackjackPays: '3:2',
  },
};

export const RuleOptions = {
  decks: {
    label: 'Número de mazos',
    type: 'select',
    options: [1, 2, 4, 6, 8],
    default: 6,
  },
  s17: {
    label: 'Dealer planta en Soft 17 (S17)',
    type: 'boolean',
    default: true,
    help: 'ON = S17 (ventaja jugador), OFF = H17 (ventaja casino)',
  },
  dasAllowed: {
    label: 'Doblar después de dividir (DAS)',
    type: 'boolean',
    default: true,
    help: 'Permite doblar tras hacer split',
  },
  surrenderAllowed: {
    label: 'Rendición tardía (Late Surrender)',
    type: 'boolean',
    default: true,
    help: 'Permite rendirse tras ver la carta del dealer',
  },
  rsaAllowed: {
    label: 'Re-dividir Ases (RSA)',
    type: 'boolean',
    default: true,
    help: 'Permite volver a dividir si sale otro As',
  },
  doubleAllowed: {
    label: 'Doblar permitido',
    type: 'boolean',
    default: true,
    help: 'Desactivar simula mesas sin doble',
  },
  blackjackPays: {
    label: 'Pago Blackjack',
    type: 'select',
    options: ['3:2', '6:5', '1:1'],
    default: '3:2',
  },
};

export function getRulesFromPreset(presetKey) {
  return { ...RulePresets[presetKey] || RulePresets.custom };
}

export function getDefaultRules() {
  return { ...RulePresets.custom };
}