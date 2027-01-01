import type { Guid } from '~/utils/types/shared'
import type { Grade } from '@/utils/types/grades'
import type { Game8Id } from '@/utils/types/game8'
import type { FandomId } from '~/utils/types/fandom'
import type { MoveType } from '@/utils/types/moves'
import type { ExtendedWeaponType } from '@/utils/types/weapons'
import { objectFromEntries } from '@/utils/functions/typeSafe'

// only for sorting purposes (when no rating from game8)
export const RATING_0 = '0'

// from fandom
export const SKILL_WEAPON = 'weapon'
export const SKILL_ASSIST = 'assist'
export const SKILL_SPECIAL = 'special'
export const SKILL_PASSIVE_A = 'passivea'
export const SKILL_PASSIVE_B = 'passiveb'
export const SKILL_PASSIVE_C = 'passivec'
export const SKILL_PASSIVE_S = 'sacredseal'
export const SKILL_PASSIVE_X = 'passivex'
// custom
export const SKILL_DUO = 'duo'
export const SKILL_HARMONIZED = 'harmonized'
export const SKILL_EMBLEM = 'emblem'
// captain skills of Summoner Duels
export const SKILL_CAPTAIN = 'captain'

export type SkillCategory =
  | typeof SKILL_WEAPON
  | typeof SKILL_ASSIST
  | typeof SKILL_SPECIAL
  | typeof SKILL_PASSIVE_A
  | typeof SKILL_PASSIVE_B
  | typeof SKILL_PASSIVE_C
  | typeof SKILL_PASSIVE_S
  | typeof SKILL_PASSIVE_X
  | typeof SKILL_DUO
  | typeof SKILL_HARMONIZED
  | typeof SKILL_EMBLEM
  | typeof SKILL_CAPTAIN

export type SkillCategoryWithIcon =
  | typeof SKILL_PASSIVE_A
  | typeof SKILL_PASSIVE_B
  | typeof SKILL_PASSIVE_C
  | typeof SKILL_PASSIVE_S
  | typeof SKILL_PASSIVE_X

export const SKILL_PASSIVE_ABC: SkillCategory[] = [
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
]

export const SKILL_CATEGORIES_FOR_PRF: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_ASSIST,
  SKILL_SPECIAL,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
]

export const SKILL_CATEGORIES: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_ASSIST,
  SKILL_SPECIAL,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
  SKILL_PASSIVE_S,
  SKILL_PASSIVE_X,
]

export const CATEGORIES_FOR_SKILLS_FILTERS: SkillCategory[][] = [
  [SKILL_WEAPON, SKILL_ASSIST, SKILL_SPECIAL, SKILL_PASSIVE_X],
  [SKILL_PASSIVE_A, SKILL_PASSIVE_B, SKILL_PASSIVE_C, SKILL_PASSIVE_S],
  [SKILL_DUO, SKILL_HARMONIZED, SKILL_EMBLEM, SKILL_CAPTAIN],
]

export const SORTED_SKILL_CATEGORIES = SKILL_CATEGORIES
const SORTED_SLOTS: SkillCategory[] = [
  ...SORTED_SKILL_CATEGORIES,
  SKILL_DUO,
  SKILL_HARMONIZED,
  SKILL_EMBLEM,
  SKILL_CAPTAIN,
]
export const SORTED_SLOT_INDEXES: { [key in SkillCategory]: number } =
  objectFromEntries(SORTED_SLOTS.map((type, index) => [type, index]))

export const SKILL_CATEGORIES_WITHOUT_NAME: SkillCategory[] = [
  SKILL_DUO,
  SKILL_HARMONIZED,
  SKILL_EMBLEM,
]

export const SKILL_CATEGORIES_WITH_ICON: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
  SKILL_PASSIVE_S,
  SKILL_PASSIVE_X,
  SKILL_CAPTAIN,
]

// no hero comes with them, so they have no owners, no availability and no banners
export const SKILL_CATEGORIES_WITHOUT_OWNERS: SkillCategory[] = [
  SKILL_PASSIVE_S,
  SKILL_CAPTAIN,
]

export const SKILL_CATEGORIES_FOR_SKILLS_LISTS: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_ASSIST,
  SKILL_SPECIAL,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
  SKILL_PASSIVE_S,
  SKILL_PASSIVE_X,
]

export const SKILL_CATEGORIES_FOR_HALL_OF_FORMS: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_ASSIST,
  SKILL_SPECIAL,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
]

export const SKILL_CATEGORIES_FOR_BINDING_WORLDS: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_ASSIST,
  SKILL_SPECIAL,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
  SKILL_PASSIVE_X,
]

export const SKILL_CATEGORIES_FOR_SCORE_CALC: SkillCategory[] = [
  SKILL_WEAPON,
  SKILL_ASSIST,
  SKILL_SPECIAL,
  SKILL_PASSIVE_A,
  SKILL_PASSIVE_B,
  SKILL_PASSIVE_C,
  SKILL_PASSIVE_S,
]

export const DEFAULT_SELECTED_TAB = SKILL_WEAPON

export const TAB_DETAILS = 'details'
export const TAB_OWNERS = 'owners'
export const TAB_DOWNGRADES = 'downgrades'
export const TAB_UPGRADES = 'upgrades'
export const TAB_BANNERS = 'banners'
export type SkillTab =
  | typeof TAB_DETAILS
  | typeof TAB_OWNERS
  | typeof TAB_DOWNGRADES
  | typeof TAB_UPGRADES
  | typeof TAB_BANNERS
export const SKILL_TABS: SkillTab[] = [
  TAB_DETAILS,
  TAB_OWNERS,
  TAB_DOWNGRADES,
  TAB_UPGRADES,
  TAB_BANNERS,
]
export const SKILL_DEFAULT_TAB = TAB_DETAILS

export const EFF_INFANTRY = 'infantry'
export const EFF_ARMORED = 'armored'
export const EFF_CAVALRY = 'cavalry'
export const EFF_FLYING = 'flying'

export const EFF_MELEE = 'melee'
export const EFF_C_BOW = 'colorless bow'
export const EFF_MAGIC = 'magic'
export const EFF_BEAST = 'beast'
export const EFF_DRAGON = 'dragon'
export const EFF_DRAGONSTONE = 'dragonstone'

export const EFF_ALL = 'all'

export type Effectiveness =
  | typeof EFF_INFANTRY
  | typeof EFF_ARMORED
  | typeof EFF_CAVALRY
  | typeof EFF_FLYING
  | typeof EFF_MELEE
  | typeof EFF_C_BOW
  | typeof EFF_MAGIC
  | typeof EFF_BEAST
  | typeof EFF_DRAGON
  | typeof EFF_DRAGONSTONE
  | typeof EFF_ALL

export type SkillId = Guid<'skill'>

export interface IRestrictions<T> {
  none?: true
  can_use?: T[]
  can_not_use?: T[]
}

// IDs of its pages on the websites
export interface ISkillLinks {
  id: SkillId
  game8_id?: Game8Id
  fandom_id?: FandomId
}

export interface ISkillData {
  id: SkillId
  base_id?: SkillId

  name: string
  category: SkillCategory
  weapon_type?: ExtendedWeaponType

  refine_kind?: string
  has_refine?: true
  refines_max_sp?: number

  image_url?: string
  // index of the icon on the Skill_Passive{N}.png sprite sheets (Skill_Captain{N}.png for the captain skills)
  icon_id?: number

  is_prf?: true
  is_arcane?: true
  sp: number
  cd?: number
  eff?: Effectiveness[]
  tier: number
  might?: number
  range?: number

  downgrade_ids?: SkillId[]
  upgrade_ids?: SkillId[]

  restrictions?: {
    moves: IRestrictions<MoveType>
    weapons: IRestrictions<ExtendedWeaponType>
  }

  // addition_date?: string
  release_date?: string
  version?: string
}

export interface ISkill extends ISkillData {
  baseId: SkillId
  nameForLink: string
  nameForSelect: string
  nameForSorting: string
  nameForFiltering: string
  sortableVersion: string
}

export interface ISkillTree {
  id: SkillId
  title: string
  skill: ISkill
  children?: ISkillTree[]
}

export interface ISkillDescription {
  id: SkillId
  full: string
  base: string
  base_keywords?: string[]
  upgrade?: string
  upgrade_keywords?: string[]
}

export interface ISkillRatingsGame8 {
  id: SkillId
  game8_rating: string | null
  game8_grade: Grade | null
}

export function filterByName(
  skill: ISkill,
  r: RegExp | null | undefined,
): boolean {
  if (!r) return false

  return (
    !!skill.nameForFiltering.match(r) ||
    !!skill.nameForSelect.match(r) ||
    !!skill.name.match(r) ||
    false
  )
}

export function filterByDescription(
  skillDescription: ISkillDescription,
  r: RegExp | null | undefined,
): boolean {
  if (!r) return false
  if (!skillDescription.full) return false

  return !!skillDescription.full.match(r)
}
