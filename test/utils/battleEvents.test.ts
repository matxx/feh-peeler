import { describe, expect, it } from 'vitest'
import type { BattleEvent } from 'feh-battle-simulator'

import {
  getVeinOwners,
  groupEvents,
  toSections,
} from '~/utils/functions/battleEvents'

const status = (unit: string, name: string, more = {}): BattleEvent => ({
  type: 'status',
  unit,
  by: 'z',
  skillId: 'w',
  status: name,
  positive: true,
  ...more,
})
const summary = (events: BattleEvent[]) =>
  groupEvents(events).map(({ events, units }) => [
    events.map((e) => ('status' in e ? e.status : e.type)).join(' '),
    ...units,
  ])

describe('groupEvents', () => {
  it('groups the units which get the same thing, even mixed', () => {
    expect(
      summary([
        status('a', 'Dodge'),
        status('a', 'Reflex'),
        status('b', 'Dodge'),
        status('b', 'Reflex'),
        status('c', 'Dodge'),
      ]),
    ).toEqual([
      ['Dodge', 'a', 'b', 'c'],
      ['Reflex', 'a', 'b'],
    ])
  })

  it('groups what the same units get, in any order', () => {
    expect(
      summary([
        status('a', 'Dodge'),
        status('b', 'Dodge'),
        status('b', 'Reflex'),
        status('a', 'Reflex'),
        {
          type: 'stats_changed',
          unit: 'a',
          by: 'z',
          skillId: 'w',
          kind: 'bonus',
          stats: { atk: 6 },
        },
      ]),
    ).toEqual([
      ['Dodge Reflex', 'a', 'b'],
      ['stats_changed', 'a'],
    ])
  })

  it('keeps apart what another unit or another skill gives', () => {
    expect(
      summary([
        status('a', 'Dodge'),
        status('b', 'Dodge', { by: 'y' }),
        status('c', 'Dodge', { by: 'y', skillId: 'v' }),
        status('d', 'Dodge'),
      ]),
    ).toHaveLength(4)
  })

  it('keeps apart what happens in two phases', () => {
    expect(
      summary([
        status('a', 'Dodge'),
        { type: 'phase_started', turn: 2, phase: 'player' },
        status('b', 'Dodge'),
      ]),
    ).toEqual([['Dodge', 'a'], ['phase_started'], ['Dodge', 'b']])
  })

  it('only groups the same amounts', () => {
    const hp = (unit: string, to: number): BattleEvent => ({
      type: 'hp_changed',
      unit,
      by: 'z',
      skillId: 'w',
      from: 40,
      to,
    })
    expect(summary([hp('a', 33), hp('b', 33), hp('c', 30)])).toEqual([
      ['hp_changed', 'a', 'b'],
      ['hp_changed', 'c'],
    ])
  })

  it('groups the same change of different cooldowns, and keeps them', () => {
    const cooldown = (unit: string, from: number, to: number): BattleEvent => ({
      type: 'cooldown_changed',
      unit,
      by: 'z',
      skillId: 'w',
      from,
      to,
    })
    const groups = groupEvents([
      cooldown('a', 4, 3),
      cooldown('b', 2, 1),
      cooldown('c', 2, 0),
    ])
    expect(groups.map(({ units }) => units)).toEqual([['a', 'b'], ['c']])
    expect(groups[0]!.cooldowns).toEqual({
      a: [{ from: 4, to: 3 }],
      b: [{ from: 2, to: 1 }],
    })
  })

  it('does not look at which penalties each unit loses', () => {
    const cleansed = (unit: string, statuses: string[]): BattleEvent => ({
      type: 'cleansed',
      unit,
      by: 'z',
      skillId: 'w',
      statuses,
      stats: true,
    })
    expect(summary([cleansed('a', ['Panic']), cleansed('b', [])])).toEqual([
      ['cleansed', 'a', 'b'],
    ])
  })
})

describe('getVeinOwners', () => {
  it('gives the last unit which applied the vein of the space', () => {
    const at = { x: 1, y: 2 }
    const vein = (by: string): BattleEvent => ({
      type: 'vein',
      by,
      skillId: 'w',
      vein: 'Ice',
      at: [{ x: 0, y: 0 }, at],
    })
    const broken: BattleEvent = {
      type: 'vein_broken',
      by: 'foe',
      at,
      vein: 'Ice',
      becomes: null,
    }
    const events = [vein('a'), vein('b'), broken]
    expect([...getVeinOwners(events).values()]).toEqual(['a', 'b', 'b'])
  })
})

describe('toSections', () => {
  const idle = { canto: null, cadenza: null }
  const phase = { type: 'phase_started', turn: 1, phase: 'player' } as const
  const defeated = { type: 'defeated', unit: 'd' } as const
  const wait = (unit: string) =>
    ({ type: 'move', unit, to: { x: 0, y: 0 } }) as const

  it('numbers the actions of each phase', () => {
    const sections = toSections([
      { state: idle, events: [phase, defeated] },
      { action: wait('a'), state: idle, events: [] },
      { action: { type: 'duo', unit: 'b' }, state: idle, events: [defeated] },
      { action: wait('b'), state: idle, events: [defeated] },
      { action: { type: 'end_phase' }, state: idle, events: [phase] },
      { action: wait('c'), state: idle, events: [] },
    ])
    expect(sections).toEqual([
      { events: [phase] },
      { title: { type: 'start' }, events: [defeated] },
      { title: { type: 'action', unit: 'a', n: 1 }, events: [] },
      { title: { type: 'duo', unit: 'b' }, events: [defeated] },
      { title: { type: 'action', unit: 'b', n: 2 }, events: [defeated] },
      { events: [phase] },
      { title: { type: 'action', unit: 'c', n: 1 }, events: [] },
    ])
  })

  it('has no start of turn when everything comes after it', () => {
    const after = { type: 'after_start_of_turn' } as const
    expect(
      toSections([{ state: idle, events: [phase, after, defeated] }]),
    ).toEqual([{ events: [phase] }, { events: [after, defeated] }])
  })

  it('keeps Canto in the action which gives it', () => {
    const canto = { ...idle, canto: { unit: 'a', to: [] } } as never
    const sections = toSections([
      { action: wait('a'), state: canto, events: [] },
      { action: wait('a'), state: idle, events: [defeated] },
      { action: wait('b'), state: idle, events: [] },
    ])
    expect(sections.map(({ title }) => title)).toEqual([
      { type: 'action', unit: 'a', n: 1 },
      undefined,
      { type: 'action', unit: 'b', n: 2 },
    ])
  })
})
