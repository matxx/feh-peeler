// @vitest-environment nuxt
import { beforeAll, describe, expect, it } from 'vitest'

import {
  top3StatsAtLevel1,
  unitStatsAtLevel as unitStatsAtLevelWith,
} from '~/utils/functions/unit-stats'
import {
  STATS,
  type GrowthVectors,
  type IUnitStat,
  type Stat,
} from '~/utils/types/units-stats'
import { fetchProdDataSnapshot } from '../support/loadProdData'

let growthVectors: GrowthVectors = []
beforeAll(async () => {
  growthVectors = (await fetchProdDataSnapshot()).growthVectors
})

const unitStatsAtLevel = (
  unitStat: IUnitStat,
  params: Omit<Parameters<typeof unitStatsAtLevelWith>[1], 'growthVectors'>,
) => unitStatsAtLevelWith(unitStat, { ...params, growthVectors })

// expected values come from the "Level 1-40 stats" & "Stat growth" pages of the wiki
// https://feheroes.fandom.com/wiki/Stat_growth
// except the ones marked [IN-GAME]: they were read in the game itself, on 2026-12-26,
// with a Beruka: Quiet Assassin and a Homer: Traveling Bard, both neutral and 3 stars

function unitStat(level1: number[], growthRates: number[], bvId: number) {
  return {
    bv_id: bvId,
    ...Object.fromEntries(
      STATS.flatMap((stat, i) => [
        [`level1_${stat}`, level1[i]],
        [`growth_rate_${stat}`, growthRates[i]],
      ]),
    ),
  } as unknown as IUnitStat
}
function toArray(stats: ReturnType<typeof unitStatsAtLevel>) {
  return STATS.map((stat) => stats[stat])
}

const JAGEN = unitStat([20, 8, 7, 8, 11], [40, 45, 40, 40, 55], 2)
const IKE = unitStat([18, 9, 7, 8, 5], [55, 60, 55, 55, 30], 85)
const ALFRED = unitStat([22, 10, 14, 13, 3], [65, 90, 75, 80, 35], 83)
const BERUKA = unitStat([20, 7, 6, 9, 5], [60, 50, 40, 65, 40], 207)
const HOMER = unitStat([18, 10, 8, 6, 11], [50, 75, 90, 45, 50], 194)

describe('unitStatsAtLevel', () => {
  it.each([
    ['bane', 21],
    [null, 22],
    ['boon', 25],
  ])('Jagen: Veteran Knight, 4 stars, level 10, %s HP', (iv, hp) => {
    const stats = unitStatsAtLevel(JAGEN, {
      level: 10,
      rarity: 4,
      ...(iv && { [iv]: 'hp' }),
    })
    expect(stats.hp).toBe(hp)
  })

  it.each([
    [10, [24, 16, 13, 14, 8]],
    [20, [29, 23, 18, 19, 12]],
    [30, [36, 29, 24, 25, 14]],
    [40, [42, 35, 31, 32, 18]],
  ])('Ike: Young Mercenary, 5 stars, level %i', (level, expected) => {
    const stats = unitStatsAtLevel(IKE, {
      level,
      rarity: 5,
    })
    expect(toArray(stats)).toEqual(expected)
  })

  it.each([
    [1, [19, 6, 5, 8, 4]],
    [5, [22, 8, 8, 12, 5]],
    [6, [22, 8, 9, 12, 5]],
  ])(
    '[IN-GAME] Beruka: Quiet Assassin, 3 stars, level %i',
    (level, expected) => {
      const stats = unitStatsAtLevel(BERUKA, { level, rarity: 3 })
      expect(toArray(stats)).toEqual(expected)
    },
  )

  it('[IN-GAME] Homer: Traveling Bard, 3 stars, level 1', () => {
    // the Atk displayed in the game was 15, with the 6 Mt of Elthunder
    const stats = unitStatsAtLevel(HOMER, { level: 1, rarity: 3 })
    expect(toArray(stats)).toEqual([17, 9, 7, 5, 10])
  })

  it('applies boons & banes (Alfred: Joyous Snowdrop, 5 stars, level 40)', () => {
    const params = { level: 40, rarity: 5 }
    const withIv = (iv: 'boon' | 'bane') =>
      STATS.map(
        (stat: Stat) =>
          unitStatsAtLevel(ALFRED, { ...params, [iv]: stat })[stat],
      )

    expect(withIv('bane')).toEqual([47, 46, 43, 45, 15])
    expect(toArray(unitStatsAtLevel(ALFRED, params))).toEqual([
      50, 49, 47, 48, 18,
    ])
    expect(withIv('boon')).toEqual([53, 53, 50, 51, 21])
  })

  it('raises the 2 highest non-HP stats, then the others, with each rarity', () => {
    const level1 = [1, 2, 3, 4, 5].map((rarity) =>
      toArray(unitStatsAtLevel(ALFRED, { level: 1, rarity })),
    )
    expect(level1).toEqual([
      [20, 8, 12, 11, 1],
      [20, 8, 13, 12, 1],
      [21, 9, 13, 12, 2],
      [21, 9, 14, 13, 2],
      [22, 10, 14, 13, 3],
    ])
  })

  it('uses the average growth without the vectors', () => {
    const at = (level: number) =>
      toArray(
        unitStatsAtLevelWith(IKE, { level, rarity: 5, growthVectors: [] }),
      )
    expect(at(20)).toEqual([29, 21, 18, 19, 11])
    expect(at(40)).toEqual([42, 35, 31, 32, 18])
  })

  it('never loses stats and reaches the level 40 stats, for all BVIDs', () => {
    for (let bvId = 0; bvId < 256; bvId++) {
      for (let rarity = 1; rarity <= 5; rarity++) {
        // Atk: more than 1 point per level at 5 stars
        const at = (level: number) =>
          toArray(
            unitStatsAtLevel(
              { ...ALFRED, bv_id: bvId },
              { level, rarity, boon: 'atk' },
            ),
          )
        const gains = [...Array(39)].map((_, i) => {
          const before = at(i + 1)
          return at(i + 2).map((value, j) => value - before[j])
        })
        expect(gains.flat().every((gain) => gain >= 0 && gain <= 2)).toBe(true)
      }
    }
  })
})

describe('top3StatsAtLevel1', () => {
  // at level 6, before the merge: 22/8/9/12/5, after the merge: 24/9/9/14/5
  // (+1 HP & Def as for any first merge, and +1 HP, Def & Atk because this unit is neutral)
  // so Atk gets the bonus even though Spd is higher at this level:
  // the stats at the current level do not matter
  it('[IN-GAME] ranks the stats at level 1 (first merge of Beruka: Quiet Assassin)', () => {
    expect(top3StatsAtLevel1(BERUKA)).toEqual(['hp', 'def', 'atk'])
  })

  // at level 1, before the merge: 17/9/7/5/10, after the merge: 19/10/7/5/12
  // (+1 HP & Res as for any first merge, and +1 HP, Res & Atk because this unit is neutral)
  // so Res gets the bonus even though Spd is the highest stat at level 40:
  // the stats at level 40 do not matter either
  it('[IN-GAME] ranks the stats at level 1 (first merge of Homer: Traveling Bard)', () => {
    expect(top3StatsAtLevel1(HOMER)).toEqual(['hp', 'res', 'atk'])
    const { hp, spd, res } = unitStatsAtLevel(HOMER, { level: 40, rarity: 3 })
    expect(spd).toBeGreaterThan(hp)
    expect(spd).toBeGreaterThan(res)
  })
})
