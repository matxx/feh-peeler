import type {
  AllySupport,
  BattleMap,
  Build,
  Element,
  KitName,
  Position,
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

// a unit of a team, before the battle
export interface IFighter {
  id: string
  team: Team
  heroId: UnitId
  skills: SkillSet
  // neutral without merges when absent
  build?: Build
  position: Position
}

export interface IPayloadToSaveV1 {
  version: 1
  map: BattleMap
  fighters: IFighter[]
  // none when absent
  seasons?: Element[]
  arena?: boolean
  // none when absent
  supports?: AllySupport[]
}

// what the selected unit is about to do
export type Target =
  { type: 'attack' | 'assist'; unit: string } | { type: 'break'; at: Position }
