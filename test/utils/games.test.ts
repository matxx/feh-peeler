import { describe, expect, it } from 'vitest'
import { GAME_ICONS_COUNT, sortGames } from '~/utils/types/games'

describe('sortGames', () => {
  it('sorts the indexes, without duplicates', () => {
    expect(sortGames([4, 3, 4, 0])).toEqual([0, 3, 4])
    expect(sortGames([10, 9])).toEqual([9, 10])
  })

  it('ignores the games without icon', () => {
    expect(sortGames([GAME_ICONS_COUNT, 14])).toEqual([14])
    expect(sortGames(['Unknown', 'Fire Emblem Engage'])).toEqual([14])
  })

  it('reads the names of older data', () => {
    expect(
      sortGames([
        'Fire Emblem: Thracia 776',
        'Fire Emblem: Genealogy of the Holy War',
      ]),
    ).toEqual([3, 4])
  })
})
