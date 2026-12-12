import type { SkillId } from './skills'
import type { UnitId } from './units'
import {
  U_AV_GENERIC_POOL_45,
  U_AV_SPECIAL_POOL_45,
  type Availability,
} from './units-availabilities'

export const MODE_SKILLS = 'skills'
export const MODE_UNITS = 'units'
export type Mode = typeof MODE_SKILLS | typeof MODE_UNITS

// 4★ SR pool & 4★ SHSR pool
export const POOLS: Availability[] = [
  U_AV_GENERIC_POOL_45,
  U_AV_SPECIAL_POOL_45,
]

export const LOCAL_STORAGE_KEY = 'feh-peeler:arena-tickets'
export const CURRENT_PAYLOAD_VERSION = 1
export interface IPayloadToSaveV1 {
  version: 1
  mode?: Mode
  wishlistSkillIds?: SkillId[]
  wishlistUnitIds: UnitId[]
}
