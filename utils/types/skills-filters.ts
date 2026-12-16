import type { MoveType } from '@/utils/types/moves'
import type { ExtendedWeaponType } from '@/utils/types/weapons'
import type { Availability } from '@/utils/types/units-availabilities'
import type { IConstants } from '~/utils/types/constants'
import type { SkillCategory } from './skills'
import { getSortableVersion } from '~/utils/functions/sortableVersion'

export const TIER = 'tier'
export const SP = 'sp'
export const CD = 'cd'
export const MIGHT = 'might'
export const RANGE = 'range'
export type Stat =
  typeof TIER | typeof SP | typeof CD | typeof MIGHT | typeof RANGE
export const STATS: Stat[] = [TIER, SP, CD, MIGHT, RANGE]

export const HOF_DISABLED = 'DISABLED'
export const HOF_13_20 = '13_20'
export const HOF_21_24 = '21_24'
export const HOF_25 = '25'
export type HoFChamber =
  typeof HOF_DISABLED | typeof HOF_13_20 | typeof HOF_21_24 | typeof HOF_25
export const HOF_FILTER_LIST: HoFChamber[] = [HOF_25, HOF_21_24, HOF_13_20]
export const HOF_25_SKILLS_VERSION_THRESHOLD = getSortableVersion('9.0')

export type ISkillStatMinMax = {
  [TIER]: [number, number]
  [SP]: [number, number]
  [CD]: [number, number]
  [MIGHT]: [number, number]
  [RANGE]: [number, number]
}

export const CAN_USE_UNION = 'union' as const
export const CAN_USE_INTERSECTION = 'intersection' as const
export type CanUseMode = typeof CAN_USE_UNION | typeof CAN_USE_INTERSECTION

export const CAN_USE_WEAPONS_TABLE_SIMPLIFIED = 'simplified' as const
export const CAN_USE_WEAPONS_TABLE_COMPLETE = 'complete' as const
export type CanUseWeaponsTable =
  | typeof CAN_USE_WEAPONS_TABLE_SIMPLIFIED
  | typeof CAN_USE_WEAPONS_TABLE_COMPLETE

export interface IFilters {
  name: string | null
  description: string | null

  categories: Set<SkillCategory>
  weaponTypes: Set<ExtendedWeaponType>

  canUse: {
    weapons: Set<ExtendedWeaponType>
    moves: Set<MoveType>
  }

  canUseMode: {
    moves: CanUseMode
    weapons: CanUseMode
    weaponsTable: CanUseWeaponsTable
  }

  hof: HoFChamber
  hofVersion: string | undefined

  availabilities: Set<Availability>
  preInheritance: Set<Availability>

  isPrf: boolean | null
  isMax: boolean | null
  isArcane: boolean | null
  hasRefine: boolean | null

  versionRange: [string | null, string | null]

  stats: ISkillStatMinMax
}

export const createFilters = (
  stats: ISkillStatMinMax,
  hofVersion?: string,
): IFilters => ({
  name: null,
  description: null,

  categories: new Set(),
  weaponTypes: new Set(),

  canUse: {
    weapons: new Set(),
    moves: new Set(),
  },

  canUseMode: {
    moves: CAN_USE_UNION,
    weapons: CAN_USE_UNION,
    weaponsTable: CAN_USE_WEAPONS_TABLE_SIMPLIFIED,
  },

  hof: HOF_DISABLED,
  hofVersion,

  availabilities: new Set(),
  preInheritance: new Set(),

  isPrf: null,
  isMax: null,
  isArcane: null,
  hasRefine: null,

  versionRange: [null, null],

  stats,
})

export const getDefaultSkillStatsMinMax = (
  constants?: IConstants,
): ISkillStatMinMax => {
  if (!constants) {
    return {
      [TIER]: [0, 4],
      [SP]: [0, 500],
      [CD]: [0, 5],
      [MIGHT]: [0, 16],
      [RANGE]: [0, 3],
    }
  }

  return {
    [TIER]: [0, constants.skills_max_tier],
    [SP]: [0, constants.skills_max_sp],
    [CD]: [0, constants.skills_max_cd],
    [MIGHT]: [0, constants.skills_max_might],
    [RANGE]: [0, constants.skills_max_range],
  }
}
