import { describe, expect, it } from 'vitest'
import { GAME_ICONS_COUNT, sortGames } from '~/utils/types/games'

describe('sortGames', () => {
  it('sorts the indexes, without duplicates', () => {
    expect(sortGames([4, 3, 4, 0])).toEqual([0, 3, 4])
    expect(sortGames([10, 9])).toEqual([9, 10])
  })

  it('ignores the games without icon', () => {
    expect(sortGames([GAME_ICONS_COUNT, 14])).toEqual([14])
  })
})
