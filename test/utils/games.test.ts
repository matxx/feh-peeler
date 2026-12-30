import { describe, expect, it } from 'vitest'
import orderBy from 'lodash-es/orderBy'
import {
  GAME_ICONS_COUNT,
  getSortableGames,
  sortGames,
} from '~/utils/types/games'

describe('sortGames', () => {
  it('sorts the indexes, without duplicates', () => {
    expect(sortGames([4, 3, 4, 0])).toEqual([0, 3, 4])
    expect(sortGames([10, 9])).toEqual([9, 10])
  })

  it('ignores the games without icon', () => {
    expect(sortGames([GAME_ICONS_COUNT, 14])).toEqual([14])
  })
})

describe('getSortableGames', () => {
  it('sorts on all the games, one after the other', () => {
    expect(
      orderBy([[10], [9, 11], [3, 10], [3, 9], [3]], getSortableGames, 'asc'),
    ).toEqual([[3], [3, 9], [3, 10], [9, 11], [10]])
  })

  it('sorts from the last game in descending order', () => {
    expect(
      orderBy([[10], [10, 3], [9, 3], [10, 9]], getSortableGames, 'desc'),
    ).toEqual([[10, 9], [10, 3], [10], [9, 3]])
  })

  it('is empty without game', () => {
    expect(getSortableGames([])).toBe('')
  })
})
