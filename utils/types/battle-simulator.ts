import type {
  AllySupport,
  BattleMap,
  Build,
  Element,
  KitName,
  Position,
  RaidStructure,
  RaidTrap,
  SkillSet,
  Team,
  Terrain,
} from 'feh-battle-simulator'

import type { UnitId } from '~/utils/types/units'

export const LOCAL_STORAGE_KEY = 'battle-simulator'
export const CURRENT_PAYLOAD_VERSION = 1

export const TEAM_PLAYER: Team = 'player'
export const TEAM_ENEMY: Team = 'enemy'
export const TEAMS: Team[] = [TEAM_PLAYER, TEAM_ENEMY]

export const KIT_WEAPON: KitName = 'weapon'
export const KIT_PRFS: KitName = 'prfs'
export const KIT_BASE: KitName = 'base'
export const KITS: KitName[] = [KIT_WEAPON, KIT_PRFS, KIT_BASE]

// where the battle takes place: each mode has its own things on the map
export const MODE_STANDARD = 'standard'
export const MODE_AETHER_RAIDS = 'aether_raids'
export const MODE_RIVAL_DOMAINS = 'rival_domains'
export const MODES = [
  MODE_STANDARD,
  MODE_AETHER_RAIDS,
  MODE_RIVAL_DOMAINS,
] as const
export type BattleMode = (typeof MODES)[number]

export const MAP_WIDTH = 6
export const MAP_HEIGHT = 8
export const MAP_SIZE_MIN = 3
export const MAP_SIZE_MAX = 12

export const TERRAIN_NAMES: Terrain[] = [
  'plain',
  'forest',
  'trench',
  'mountain',
  'water',
  'wall',
  'breakable',
  'breakable_2',
  'defensive',
  'defensive_forest',
  'defensive_trench',
]
export const BASE_NAMES: Terrain[] = [
  'player_fortress',
  'enemy_fortress',
  'player_camp',
  'enemy_camp',
]

// what a click puts on a space
export type Brush =
  | { type: 'terrain'; terrain: Terrain }
  | { type: 'structure'; item: Omit<RaidStructure, 'at'> }
  | { type: 'trap'; item: Omit<RaidTrap, 'at'> }

// a unit of a team, before the battle
export interface IFighter {
  id: string
  team: Team
  heroId: UnitId
  skills: SkillSet
  // neutral without merges when absent
  build?: Build
  // kept while the unit is in reserve
  position: Position
  // not on the map at the start of the battle
  isReserve?: boolean
}

// everything chosen before the battle
export interface IBattlePlan {
  map: BattleMap
  fighters: IFighter[]
  // standard when absent
  mode?: BattleMode
  // none when absent
  seasons?: Element[]
  arena?: boolean
  supports?: AllySupport[]
  // Aether Raids
  chaos?: boolean
  structures?: RaidStructure[]
  traps?: RaidTrap[]
}

export interface IPayloadToSaveV1 extends IBattlePlan {
  version: 1
}

// what the selected unit is about to do
export type Target =
  { type: 'attack' | 'assist'; unit: string } | { type: 'break'; at: Position }
