import { describe, expect, it } from 'vitest'
import type { BattleState, Reach, UnitState } from 'feh-battle-simulator'

import { getAvailableSkill } from '~/utils/functions/availableSkill'

const state = { phase: 'player' } as BattleState
const ready = { ready: true } as Reach['style']

const available = (unit: Partial<UnitState>, reach: Partial<Reach> = {}) =>
  getAvailableSkill(
    state,
    { team: 'player', acted: false, duoSkill: null, ...unit } as UnitState,
    { duo: false, style: null, ...reach },
  )

describe('getAvailableSkill', () => {
  it('gives nothing to a unit without a Style or a Duo Skill', () => {
    expect(available({})).toBeUndefined()
  })

  it('gives the Duo Skill until it is used, even after the action', () => {
    const unit = { duoSkill: 'duo', duoUsed: false, acted: true }
    expect(available(unit, { duo: true })).toEqual({
      type: 'duo',
      isUsable: true,
    })
    expect(available(unit)).toEqual({ type: 'duo', isUsable: false })
    expect(available({ ...unit, duoUsed: true })).toBeUndefined()
  })

  it('gives a Duo Skill which can be used again', () => {
    const unit = { duoSkill: 'duo', duoUsed: true }
    expect(available(unit, { duo: true })).toEqual({
      type: 'duo',
      isUsable: true,
    })
  })

  it('gives the Style before the action, the Duo Skill after', () => {
    const unit = { duoSkill: 'duo', duoUsed: false }
    expect(available(unit, { style: ready })).toEqual({
      type: 'style',
      isUsable: true,
    })
    expect(
      available({ ...unit, acted: true }, { style: ready, duo: true }),
    ).toEqual({ type: 'duo', isUsable: true })
  })

  it('cannot use a Style during the phase of the other team', () => {
    expect(available({ team: 'enemy' }, { style: ready })).toEqual({
      type: 'style',
      isUsable: false,
    })
  })

  it('does not give a Style which is not ready', () => {
    const style = { ready: false } as Reach['style']
    expect(available({}, { style })).toBeUndefined()
  })
})
