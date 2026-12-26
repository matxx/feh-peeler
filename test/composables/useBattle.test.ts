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

describe('Style', () => {
  const unit = { id: 'a', team: 'player', hp: 40, acted: false, position }
  const foe = { id: 'd', team: 'enemy', hp: 40, position: { x: 0, y: 3 } }
  const state = {
    units: [unit, foe],
    phase: 'player',
    canto: null,
  } as unknown as BattleState
  const step = { state, events: [] }
  const nothing = { moves: [], attacks: [], assists: [], breaks: [] }

  function select(ready: boolean) {
    const style = {
      ...nothing,
      name: 'Test Style',
      ready,
      attacks: [{ target: 'd', from: [position] }],
    }
    const apply = vi.fn(() => step)
    const engine = {
      createBattle: () => step,
      reach: () => ({ ...nothing, duo: false, style }),
      apply,
    } as unknown as Engine
    const battle = useBattle(shallowRef(engine))
    battle.start({ player: [], enemy: [] })
    battle.clickSpace(position)
    return { battle, apply }
  }

  it('changes what the unit can attack, for one action', () => {
    const { battle, apply } = select(true)
    battle.toggleStyle()
    expect(battle.reach.value?.attacks).toHaveLength(1)
    battle.clickSpace(foe.position)
    battle.confirm()
    expect(apply).toHaveBeenCalledWith(state, {
      type: 'attack',
      unit: 'a',
      target: 'd',
      to: position,
      style: true,
    })
    expect(battle.isStyleActive.value).toBe(false)
  })

  it('forgets the target when it is cancelled', () => {
    const { battle } = select(true)
    battle.toggleStyle()
    battle.clickSpace(foe.position)
    battle.toggleStyle()
    expect(battle.target.value).toBeNull()
    expect(battle.reach.value?.attacks).toEqual([])
  })

  it('is not used when it is not ready', () => {
    const { battle } = select(false)
    expect(battle.canUseStyle.value).toBe(false)
    battle.toggleStyle()
    expect(battle.isStyleActive.value).toBe(false)
  })
})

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

describe('Cadenza', () => {
  const unit = { id: 'a', team: 'player', hp: 40, acted: true, position }
  const other = { ...unit, id: 'b', acted: false, position: { x: 1, y: 0 } }
  const foe = { id: 'd', team: 'enemy', hp: 40, position: { x: 0, y: 3 } }
  const state = {
    units: [unit, other, foe],
    phase: 'player',
    canto: null,
    cadenza: { unit: 'a', targets: ['d'] },
  } as unknown as BattleState
  const step = { state, events: [] }

  function start() {
    const apply = vi.fn(() => step)
    const engine = {
      createBattle: () => step,
      reach: () => ({
        moves: [{ to: position }],
        attacks: [{ target: 'd', from: [position] }],
        assists: [],
        breaks: [],
        duo: false,
        style: null,
      }),
      apply,
    } as unknown as Engine
    const battle = useBattle(shallowRef(engine))
    battle.start({ player: [], enemy: [] })
    // any action before it
    battle.endPhase()
    return { battle, apply }
  }

  it('is given up without a target', () => {
    const { battle, apply } = start()
    battle.confirm()
    expect(apply).toHaveBeenCalledWith(state, {
      type: 'move',
      unit: 'a',
      to: position,
    })
  })

  it('keeps the unit selected until it attacks or gives up', () => {
    const { battle, apply } = start()
    expect(battle.selected.value?.id).toBe('a')
    battle.clickSpace(other.position)
    expect(battle.selected.value?.id).toBe('a')
    battle.clickSpace(foe.position)
    battle.confirm()
    expect(apply).toHaveBeenLastCalledWith(
      state,
      expect.objectContaining({ type: 'attack', unit: 'a', target: 'd' }),
    )
  })
})
