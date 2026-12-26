import { describe, expect, it, vi } from 'vitest'
import type { BattleState, Engine, Reach } from 'feh-battle-simulator'

import useBattle from '~/composables/useBattle'

const position = { x: 0, y: 0 }

// a battle with one unit, which has already acted
function setup(duo: boolean) {
  const unit = { id: 'duo', team: 'player', hp: 40, acted: true, position }
  const state = {
    units: [unit],
    phase: 'player',
    canto: null,
  } as unknown as BattleState
  const step = { state, events: [] }
  const reach = { duo, moves: [] } as unknown as Reach
  const apply = vi.fn(() => step)
  const engine = {
    createBattle: () => step,
    reach: () => reach,
    apply,
  } as unknown as Engine
  const battle = useBattle(shallowRef(engine))
  battle.start({ player: [], enemy: [] })
  battle.clickSpace(position)
  return { battle, state, apply }
}

describe('Duo Skill', () => {
  it('can be used after the action of the unit, which stays selected', () => {
    const { battle, state, apply } = setup(true)
    expect(battle.isPlayable.value).toBe(false)
    expect(battle.canUseDuoSkill.value).toBe(true)
    battle.useDuoSkill()
    expect(apply).toHaveBeenCalledWith(state, { type: 'duo', unit: 'duo' })
    expect(battle.selected.value?.id).toBe('duo')
  })

  it('is not used when the engine forbids it', () => {
    const { battle, apply } = setup(false)
    expect(battle.canUseDuoSkill.value).toBe(false)
    battle.useDuoSkill()
    expect(apply).not.toHaveBeenCalled()
  })
})
