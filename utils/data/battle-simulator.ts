import type { Team, Terrain, TrapKind } from 'feh-battle-simulator'

export const TERRAIN_COLORS: Record<Terrain, string> = {
  plain: 'bg-light-green-lighten-3',
  forest: 'bg-green-darken-1',
  trench: 'bg-brown-lighten-3',
  mountain: 'bg-brown-darken-1',
  water: 'bg-blue-lighten-2',
  wall: 'bg-grey-darken-3',
  breakable: 'bg-grey-lighten-1',
  breakable_2: 'bg-grey',
  defensive: 'bg-amber-lighten-3',
  defensive_forest: 'bg-green-darken-1',
  defensive_trench: 'bg-brown-lighten-3',
  player_fortress: 'bg-blue-lighten-3',
  enemy_fortress: 'bg-red-lighten-3',
  player_camp: 'bg-blue-lighten-3',
  enemy_camp: 'bg-red-lighten-3',
}

export const TERRAIN_ICONS: Partial<Record<Terrain, string>> = {
  forest: 'mdi-pine-tree',
  trench: 'mdi-dots-grid',
  mountain: 'mdi-image-filter-hdr',
  water: 'mdi-waves',
  wall: 'mdi-wall',
  breakable: 'mdi-numeric-1-box-outline',
  breakable_2: 'mdi-numeric-2-box-outline',
  defensive: 'mdi-shield-outline',
  defensive_forest: 'mdi-shield',
  defensive_trench: 'mdi-shield',
  player_fortress: 'mdi-castle',
  enemy_fortress: 'mdi-castle',
  player_camp: 'mdi-flag',
  enemy_camp: 'mdi-flag',
}

// by their name without "(O)" or "(D)"
export const STRUCTURE_ICONS: Record<string, string> = {
  Fortress: 'mdi-castle',
  'Bolt Tower': 'mdi-lightning-bolt',
  'Healing Tower': 'mdi-heart-plus',
  'Panic Manor': 'mdi-emoticon-dead',
  'Tactics Room': 'mdi-strategy',
  Catapult: 'mdi-bomb',
  'Infantry School': 'mdi-walk',
  'Armor School': 'mdi-shield-account',
  'Cavalry School': 'mdi-horse-variant',
  'Flier School': 'mdi-bird',
  'Bright Shrine': 'mdi-white-balance-sunny',
  'Dark Shrine': 'mdi-weather-night',
  'Safety Fence': 'mdi-fence',
  "Duo's Hindrance": 'mdi-account-multiple-remove',
  "Duo's Indulgence": 'mdi-account-multiple-plus',
  'Escape Ladder': 'mdi-ladder',
  'Calling Circle': 'mdi-circle-double',
  'Aether Fountain': 'mdi-fountain',
  'Aether Amphorae': 'mdi-cup-water',
}
export const TRAP_ICONS: Record<TrapKind, string> = {
  Bolt: 'mdi-flash-alert',
  Heavy: 'mdi-weight',
  Hex: 'mdi-hexagram',
}

export const TEAM_COLORS: Record<Team, string> = {
  player: 'blue-darken-2',
  enemy: 'red-darken-2',
}
export const TEAM_TEXT_COLORS: Record<Team, string> = {
  player: 'text-blue-darken-3',
  enemy: 'text-red-darken-3',
}

// of the files of the game, in the order of their release
export const VEIN_NUMBERS: Record<string, number> = {
  Stone: 1,
  Flame: 2,
  Green: 3,
  Haze: 4,
  Water: 5,
  Ice: 6,
  Vert: 7,
  Icicle: 8,
  Hell: 9,
}
// they block the way of the foes
export const BLOCKING_VEINS = ['Ice', 'Icicle']

// what the unit is about to do
export const ACTION_ICONS = {
  attack: 'mdi-sword',
  assist: 'mdi-hand-heart',
  break: 'mdi-hammer',
  move: 'mdi-walk',
  wait: 'mdi-timer-sand',
  stay: 'mdi-timer-sand',
  endCadenza: 'mdi-flag-checkered',
}
export type BattleActionType = keyof typeof ACTION_ICONS

// buttons of the game
export const STYLE_BUTTON = {
  sheet: 'Btn_Style',
  frame: 'Btn_Style.0.png',
} as const
export const DUO_BUTTON = {
  sheet: 'SRPGMenu',
  frame: 'Btn_Pair.0.png',
} as const
export const HARMONIZED_BUTTON = {
  sheet: 'SRPGMenu',
  frame: 'Btn_TwinWorld.0.png',
} as const
