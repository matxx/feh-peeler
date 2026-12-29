import { describe, expect, it } from 'vitest'
import { mergeExtras } from '~/utils/functions/mergeExtras'

interface Item {
  id: string
  bst: number
  release_date?: string
  theme?: string
  is_tt?: true
}

describe('mergeExtras', () => {
  const guessed: Item = {
    id: 'A',
    bst: 180,
    release_date: '2026-12-31',
    theme: 'new_year',
    is_tt: true,
  }

  it('overrides the fields of the game', () => {
    expect(
      mergeExtras([guessed], [{ id: 'A', release_date: '2027-01-01' }]),
    ).toEqual([{ ...guessed, release_date: '2027-01-01' }])
  })

  it('removes the wrong guesses with empty values', () => {
    const [item] = mergeExtras(
      [guessed],
      [{ id: 'A', theme: null, is_tt: false }],
    )
    expect(item).toEqual({
      id: 'A',
      bst: 180,
      release_date: '2026-12-31',
    })
    expect(guessed.theme).toBe('new_year')
  })

  it('keeps the items without extras, and ignores the extras without item', () => {
    expect(mergeExtras([guessed], [])).toEqual([guessed])
    expect(mergeExtras([guessed], [{ id: 'B', bst: 1 }])).toEqual([guessed])
  })
})
