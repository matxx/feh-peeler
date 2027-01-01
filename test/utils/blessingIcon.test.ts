import { describe, expect, it } from 'vitest'
import {
  getBlessingCell,
  getChosenCell,
  getHeroBlessingCell,
} from '~/utils/functions/blessingIcon'
import {
  ELEMENT_ANIMA,
  ELEMENT_EARTH,
  ELEMENT_FIRE,
  ELEMENT_LIGHT,
} from '~/utils/types/elements'

describe('getHeroBlessingCell', () => {
  it('uses a row for the legendary heroes and one for the chosen heroes', () => {
    expect(
      getHeroBlessingCell({ element: ELEMENT_FIRE, is_legendary: true }),
    ).toEqual([0, 1])
    expect(
      getHeroBlessingCell({ element: ELEMENT_EARTH, is_chosen: true }),
    ).toEqual([3, 2])
  })

  it('uses the row given by the game for the mythic heroes', () => {
    const mythic = { is_mythic: true } as const

    expect(
      getHeroBlessingCell({
        ...mythic,
        element: ELEMENT_LIGHT,
        mythic_icon: 1,
      }),
    ).toEqual([4, 1])
    expect(
      getHeroBlessingCell({
        ...mythic,
        element: ELEMENT_ANIMA,
        mythic_icon: 3,
      }),
    ).toEqual([7, 3])
    // older data, without mythic_icon
    expect(getHeroBlessingCell({ ...mythic, element: ELEMENT_LIGHT })).toEqual([
      4, 1,
    ])
  })

  it('has no icon for the other heroes', () => {
    expect(getHeroBlessingCell({})).toBeUndefined()
  })
})

describe('getBlessingCell', () => {
  it('uses the first row', () => {
    expect(getBlessingCell(ELEMENT_FIRE)).toEqual([0, 0])
    expect(getBlessingCell(ELEMENT_ANIMA)).toEqual([7, 0])
  })
})

describe('getChosenCell', () => {
  it('uses the row of the chosen heroes', () => {
    expect(getChosenCell(ELEMENT_EARTH)).toEqual([3, 2])
  })
})
