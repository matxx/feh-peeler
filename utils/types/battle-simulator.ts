import type {
  AllySupport,
  BattleMap,
  Build,
  Element,
  GameMapRow,
  KitName,
  Position,
  RaidStructure,
  RaidTrap,
  SkillSet,
  Stats,
  Team,
  Terrain,
} from 'feh-battle-simulator'

import type { UnitId } from '~/utils/types/units'
import type { WeaponType } from '~/utils/types/weapons'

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

// where the maps of the game are in maps.json
export const GAME_MAP_GROUPS = {
  [MODE_STANDARD]: [
    'story',
    'paralogues',
    'xenologues',
    'basics',
    'skill_studies',
    'grandmaster',
    'legendary',
    'bound',
    'events',
  ],
  [MODE_AETHER_RAIDS]: ['aether_raids'],
  [MODE_RIVAL_DOMAINS]: ['rival_domains'],
} as const satisfies Record<BattleMode, string[]>
export type GameMapGroup = (typeof GAME_MAP_GROUPS)[BattleMode][number]

export interface IGameMapStage {
  group: GameMapGroup
  book?: number
  chapter?: string
  name: string
  feature?: string
  // from the easiest one
  maps: { id: string; difficulty?: string }[]
}
export interface IGameMaps {
  stages: IGameMapStage[]
  maps: Record<string, GameMapRow>
}

// the map of the game a plan comes from
export interface IChosenMap {
  id: string
  name: string
  // of the player's team
  starts: Position[]
  turns?: number
  defend?: number
  // its units which are not in the battle
  leftOut: number
}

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
  // of a unit of a map of the game: its stats without its skills
  baseStats?: Stats
  cooldown?: number
  // it is in reserve until the start of this turn
  turn?: number
}

// everything chosen before the battle
export interface IBattlePlan {
  map: BattleMap
  // absent once the map is changed
  gameMap?: IChosenMap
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

// how the history shows a unit
export interface ILogUnit {
  // none for a generic enemy
  unitId?: UnitId
  name: string
  team: Team
  image?: string
  // shown without an image
  weapon?: WeaponType
  isHarmonized?: boolean
}
