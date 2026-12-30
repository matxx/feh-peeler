import isNil from 'lodash-es/isNil'

import { objectFromEntries, type IndexedBy } from '~/utils/functions/typeSafe'
import {
  ATK,
  DEF,
  HP,
  RES,
  SPD,
  STATS,
  type GrowthVectors,
  type IUnitStat,
  type Stat,
} from '~/utils/types/units-stats'

// formulas from
// https://feheroes.fandom.com/wiki/Stat_growth
// https://feheroes.fandom.com/wiki/Module:StatTable

export const GROWTH_RATE_DIFF = 5

// number of level ups between levels 1 and 40
const LEVEL_UPS = 39
const VECTORS_BY_GROWTH_VALUE = 64

const GROWTH_VECTOR_STAT_OFFSETS = {
  [HP]: -35,
  [ATK]: -28,
  [SPD]: -21,
  [DEF]: -14,
  [RES]: -7,
}

// sorted by priority in case of ties
const NON_HP_STATS = [ATK, SPD, DEF, RES] as const

// growth rates are defined for 3 stars units
// (integers only: `growthRate * (0.79 + 0.07 * rarity)` has rounding errors)
export function appliedGrowthRate(growthRate: number, rarity: number) {
  return Math.floor((growthRate * (79 + 7 * rarity)) / 100)
}

// from the neutral stats at level 1 and 5 stars:
// - from an odd rarity to the next one, the 2 highest non-HP stats get +1
//   (ties are resolved in the order Atk > Spd > Def > Res)
// - from an even rarity to the next one, HP and the other 2 stats get +1
export function neutralLevel1Stats(
  unitStat: IUnitStat,
  rarity: number,
): IndexedBy<Stat, number> {
  // `sort` is stable, so the order of `NON_HP_STATS` is kept for ties
  const top2Stats = [...NON_HP_STATS]
    .sort((a, b) => unitStat[`level1_${b}`] - unitStat[`level1_${a}`])
    .slice(0, 2)

  return objectFromEntries(
    STATS.map((stat) => [
      stat,
      unitStat[`level1_${stat}`] -
        Math.floor(((top2Stats.some((s) => s === stat) ? 5 : 6) - rarity) / 2),
    ]),
  )
}

// the 3 stats which get +1 with the first merge of a neutral unit
// (verified in the game, see the [IN-GAME] tests in test/utils/unitStats.test.ts)
// (ties are resolved in the order HP > Atk > Spd > Def > Res)
export function top3StatsAtLevel1(unitStat: IUnitStat): Stat[] {
  // these are the same 3 stats for all rarities
  return [...STATS]
    .sort((a, b) => unitStat[`level1_${b}`] - unitStat[`level1_${a}`])
    .slice(0, 3)
}

// points gained between level 1 and `level`
function growthAtLevel(
  stat: Stat,
  neutralLevel1Stat5Stars: number,
  appliedRate: number,
  level: number,
  bvId: number | null | undefined,
  growthVectors: GrowthVectors,
) {
  const growthValue = Math.floor((LEVEL_UPS * appliedRate) / 100)

  if (level <= 1) return 0
  // same result for all growth vectors
  if (level > LEVEL_UPS) return growthValue
  // unknown growth vector (or the file could not be loaded): use the average growth
  const vectors = growthVectors[growthValue % LEVEL_UPS]
  if (isNil(bvId) || !vectors)
    return Math.floor(((level - 1) * appliedRate) / 100)

  const id =
    3 * neutralLevel1Stat5Stars +
    GROWTH_VECTOR_STAT_OFFSETS[stat] +
    appliedRate +
    bvId
  const vectorId =
    ((id % VECTORS_BY_GROWTH_VALUE) + VECTORS_BY_GROWTH_VALUE) %
    VECTORS_BY_GROWTH_VALUE
  // growth values can be higher than 39 (ex: 42 for a 90% growth rate with a boon at 5 stars):
  // then the stat gets +1 at each level, and the vector gives the remaining points
  const vector = vectors[vectorId]

  let growth = Math.floor(growthValue / LEVEL_UPS) * (level - 1)
  for (let l = 2; l <= level; l++) {
    // the n-th bit tells whether the stat increases when reaching level n
    // (no bitwise operators: they are limited to 32 bits)
    growth += Math.floor(vector / 2 ** l) % 2
  }
  return growth
}

export function unitStatsAtLevel(
  unitStat: IUnitStat,
  {
    level,
    rarity,
    boon,
    bane,
    growthVectors,
  }: {
    level: number
    rarity: number
    boon?: Stat | null
    bane?: Stat | null
    growthVectors: GrowthVectors
  },
): IndexedBy<Stat, number> {
  const level1Stats = neutralLevel1Stats(unitStat, rarity)

  return objectFromEntries(
    STATS.map((stat) => {
      const iv = (boon === stat ? 1 : 0) - (bane === stat ? 1 : 0)

      return [
        stat,
        level1Stats[stat] +
          iv +
          growthAtLevel(
            stat,
            unitStat[`level1_${stat}`],
            appliedGrowthRate(
              unitStat[`growth_rate_${stat}`] + iv * GROWTH_RATE_DIFF,
              rarity,
            ),
            level,
            unitStat.bv_id,
            growthVectors,
          ),
      ]
    }),
  )
}
