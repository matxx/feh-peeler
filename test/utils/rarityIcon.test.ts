import { describe, expect, it } from 'vitest'
import { getRarityIcon } from '~/utils/functions/rarityIcon'

describe('getRarityIcon', () => {
  it('finds the star of each rarity', () => {
    expect(getRarityIcon(1)).toMatchObject({ x: 5, y: 395 })
    expect(getRarityIcon(5)).toMatchObject({ x: 365, y: 395 })
  })

  it('has no star for 4.5, which is not in the game', () => {
    expect(getRarityIcon(4.5)).toBeUndefined()
  })
})
