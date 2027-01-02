import { describe, expect, it } from 'vitest'
import type {
  AllySupport,
  CombatSide,
  Database,
  GameMapRow,
  Reach,
  SupportRank,
} from 'feh-battle-simulator'

import {
  canStandOn,
  chooseOrigin,
  createMap,
  getActiveSupports,
  getOrigins,
  getStartPosition,
  getTraits,
  isSameSkillSet,
  mapInMode,
  onGameMap,
  parsePayload,
  resizeMap,
  setSupport,
  setTraits,
  shownDamage,
  toAction,
  toBattleSetup,
} from '~/utils/functions/battle-simulator'
import type {
  BattleMode,
  IBattlePlan,
  IFighter,
  IPayloadToSaveV1,
} from '~/utils/types/battle-simulator'
import type { UnitId } from '~/utils/types/units'

const fighter = (id: string, team: 'player' | 'enemy'): IFighter => ({
  id,
  team,
  heroId: 'PID_test' as UnitId,
  skills: {},
  position: { x: 0, y: 0 },
})

describe('shownDamage', () => {
  const side = (more: Partial<CombatSide>) =>
    ({
      aoeDamage: null,
      damage: 20,
      strikes: 1,
      potent: null,
      ...more,
    }) as CombatSide

  // the forecasts seen in the game
  it.each([
    [{ damage: 47 }, '47'],
    [{ strikes: 2, potent: 100 }, '20×3'],
    [{ aoeDamage: 59, damage: 127, strikes: 2, potent: 80 }, '59+99×3'],
    [{ damage: null }, '-'],
  ])('%o', (more, expected) => {
    expect(shownDamage(side(more))).toBe(expected)
  })

  it('leaves the Special to the ally protected by Savior', () => {
    expect(shownDamage(side({ aoeDamage: 59 }), false)).toBe('20')
  })
})

describe('onGameMap', () => {
  const database = {
    heroes: new Map(
      ['PID_test', 'EID_1'].map((id) => [id, { moveType: 'Infantry' }]),
    ),
    skills: new Map([['SID_1', {}]]),
    hero: () => ({ moveType: 'Infantry' }),
  } as unknown as Database
  const unit = {
    id: 'EID_1',
    at: [1, 2] as [number, number],
    stats: [40, 30, 20, 10, 5],
    skills: ['SID_1', null, null, null, null, null, null, null],
    rarity: 5,
    level: 40,
  }
  const row = (more: Partial<GameMapRow> = {}): GameMapRow => ({
    width: 3,
    height: 3,
    // a forest at the top
    terrain: [
      [0, 0, 0],
      [0, 0, 0],
      [3, 0, 0],
    ],
    starts: [[2, 1]],
    units: [unit],
    ...more,
  })
  const load = (
    more?: Partial<GameMapRow>,
    plan: Partial<IBattlePlan> = {},
  ) => {
    let count = 0
    return onGameMap(
      { map: createMap(), fighters: [], ...plan },
      { id: 'PB001', name: 'A map', row: row(more) },
      database,
      () => `new-${++count}`,
    )
  }

  it('brings its foes, with their stats', () => {
    const { map, fighters, gameMap } = load({ turns: 3 })
    expect(map.terrain[2]).toEqual(['forest', 'plain', 'plain'])
    expect(gameMap).toEqual({
      id: 'PB001',
      name: 'A map',
      starts: [{ x: 2, y: 1 }],
      turns: 3,
      leftOut: 0,
    })
    expect(fighters).toEqual([
      {
        id: 'new-1',
        team: 'enemy',
        heroId: 'EID_1',
        skills: { weapon: 'SID_1' },
        position: { x: 1, y: 2 },
        baseStats: { hp: 40, atk: 30, spd: 20, def: 10, res: 5 },
      },
    ])
    expect(toBattleSetup(load()).enemy[0]!.baseStats!.hp).toBe(40)
  })

  it('puts the team on its spaces, the others in reserve', () => {
    const { fighters } = load(undefined, {
      fighters: [
        fighter('a', 'player'),
        fighter('b', 'player'),
        fighter('old', 'enemy'),
      ],
    })
    expect(
      fighters.map(({ id, position, isReserve }) => [id, position, isReserve]),
    ).toEqual([
      ['a', { x: 2, y: 1 }, undefined],
      ['b', { x: 0, y: 0 }, true],
      ['new-1', { x: 1, y: 2 }, undefined],
    ])
  })

  it('replaces the team when the map has one', () => {
    const { fighters } = load(
      { units: [{ ...unit, ally: true }] },
      { fighters: [fighter('a', 'player')] },
    )
    expect(fighters.map(({ id, team }) => [id, team])).toEqual([
      ['new-1', 'player'],
    ])
  })

  it('makes the reinforcements come on their turn', () => {
    const plan = load({ units: [{ ...unit, turn: 2 }] })
    const setup = toBattleSetup(plan)
    expect(setup.enemy).toEqual([])
    expect(setup.reinforcements).toMatchObject([{ id: 'new-1', turn: 2 }])
  })

  it('counts the units it cannot bring', () => {
    const { fighters, gameMap } = load({
      units: [
        { ...unit, conditional: true },
        { ...unit, id: 'PID_too_recent' },
      ],
    })
    expect([fighters, gameMap!.leftOut]).toEqual([[], 2])
  })

  it('keeps both teams in Aether Raids, and what is on a plain', () => {
    const { fighters, structures } = load(
      { units: [] },
      {
        mode: 'aether_raids',
        fighters: [fighter('a', 'player'), fighter('b', 'enemy')],
        structures: [
          { name: 'Bolt Tower (D)', side: 'defense', at: { x: 0, y: 2 } },
          { name: 'Panic Manor (D)', side: 'defense', at: { x: 1, y: 2 } },
        ],
      },
    )
    expect(fighters.map(({ id }) => id)).toEqual(['a', 'b'])
    expect(structures!.map(({ name }) => name)).toEqual(['Panic Manor (D)'])
  })

  it('can be saved and read again', () => {
    const payload: IPayloadToSaveV1 = { version: 1, ...load({ turns: 3 }) }
    expect(parsePayload(JSON.parse(JSON.stringify(payload)))).toEqual(payload)
    expect(() =>
      parsePayload({
        ...payload,
        gameMap: { ...payload.gameMap!, starts: [{ x: 9, y: 9 }] },
      }),
    ).toThrow('invalid game map')
  })
})

describe('map', () => {
  it('keeps the terrain when its size changes', () => {
    const map = createMap(3, 3)
    map.terrain[1]![2] = 'forest'
    const larger = resizeMap(map, 4, 4)
    expect(larger.terrain[1]).toEqual(['plain', 'plain', 'forest', 'plain'])
    expect(larger.terrain).toHaveLength(4)
    expect(resizeMap(larger, 2, 2).terrain).toEqual([
      ['plain', 'plain'],
      ['plain', 'plain'],
    ])
  })

  it('places a team on its side, where the unit can stand', () => {
    const map = createMap()
    map.terrain[0]![0] = 'mountain'
    const taken = [{ x: 1, y: 0 }]
    const start = (...args: ['player' | 'enemy', 'Infantry' | 'Flying']) =>
      getStartPosition({ map }, ...args, taken)
    expect(start('player', 'Infantry')).toEqual({ x: 2, y: 0 })
    expect(start('player', 'Flying')).toEqual({ x: 0, y: 0 })
    expect(start('enemy', 'Infantry')).toEqual({ x: 0, y: 7 })
  })

  it('keeps the units out of the bases of the foes, and off the structures', () => {
    const map = createMap()
    map.terrain[0]![0] = 'enemy_camp'
    const structures = [
      { name: 'Bolt Tower (O)', side: 'offense' as const, at: { x: 1, y: 0 } },
      {
        name: 'Calling Circle (O)',
        side: 'offense' as const,
        at: { x: 2, y: 0 },
      },
    ]
    const can = (x: number, team: 'player' | 'enemy') =>
      canStandOn({ map, structures }, { x, y: 0 }, 'Infantry', team)
    expect(can(0, 'player')).toBe(false)
    expect(can(0, 'enemy')).toBe(true)
    expect(can(1, 'player')).toBe(false)
    expect(can(2, 'player')).toBe(true)
  })

  it('has bases in Rival Domains only', () => {
    const map = createMap()
    map.terrain[0]![0] = 'enemy_camp'
    map.terrain[0]![1] = 'forest'
    const row = (mode: BattleMode) => mapInMode(map, mode).terrain[0]!
    expect(row('rival_domains').slice(0, 2)).toEqual(['enemy_camp', 'forest'])
    expect(row('aether_raids').slice(0, 2)).toEqual(['plain', 'forest'])
    expect(map.terrain[0]![0]).toBe('enemy_camp')
  })
})

it('compares skills whatever their order, without the empty slots', () => {
  expect(
    isSameSkillSet(
      { weapon: 'a', assist: 'b' },
      { assist: 'b', special: undefined, weapon: 'a' },
    ),
  ).toBe(true)
  expect(isSameSkillSet({ weapon: 'a' }, { weapon: 'b' })).toBe(false)
})

describe('setup', () => {
  const structure = {
    name: 'Calling Circle (D)',
    side: 'defense' as const,
    at: { x: 3, y: 3 },
  }
  const setupIn = (mode: BattleMode, more: Partial<IBattlePlan> = {}) =>
    toBattleSetup({
      map: createMap(),
      fighters: [
        fighter('a', 'player'),
        fighter('b', 'enemy'),
        { ...fighter('c', 'enemy'), isReserve: true },
      ],
      mode,
      arena: true,
      supports: [{ units: ['b', 'c'], rank: 'S' }],
      structures: [structure],
      ...more,
    })

  it('splits the fighters into two teams, without the reserve', () => {
    const setup = setupIn('standard')
    expect(setup.player.map((u) => u.id)).toEqual(['a'])
    expect(setup.enemy.map((u) => u.id)).toEqual(['b'])
    expect(setup.supports).toEqual([])
    expect(setup.arena).toBe(true)
    expect(setup).not.toHaveProperty('aetherRaids')
    expect(setup).not.toHaveProperty('brigades')
  })

  it('has the structures and the hero of the Calling Circle in Aether Raids', () => {
    const setup = setupIn('aether_raids', { chaos: true })
    expect(setup.aetherRaids).toMatchObject({
      chaos: true,
      structures: [structure],
      traps: [],
      reinforcements: { defense: { id: 'c' } },
    })
    expect(setup.aetherRaids!.reinforcements).not.toHaveProperty('offense')
    expect(setup.supports).toEqual([])
    expect(setup.arena).toBe(false)
  })

  it('has the brigades in Rival Domains, with their supports', () => {
    const setup = setupIn('rival_domains')
    expect(setup.brigades).toMatchObject({ enemy: { units: [{ id: 'c' }] } })
    expect(setup.brigades).not.toHaveProperty('player')
    expect(setup.supports).toHaveLength(1)
    expect(setup).not.toHaveProperty('aetherRaids')
  })
})

describe('target', () => {
  const near = { x: 0, y: 1 }
  const far = { x: 3, y: 3 }
  const reach: Reach = {
    movement: 2,
    moves: [],
    attacks: [{ target: 'foe', from: [far, near] }],
    assists: [],
    duo: false,
    style: null,
    breaks: [{ at: { x: 5, y: 5 }, from: [far] }],
  }

  it('finds from where it can be reached', () => {
    expect(getOrigins(reach, { type: 'attack', unit: 'foe' })).toHaveLength(2)
    expect(getOrigins(reach, { type: 'assist', unit: 'foe' })).toEqual([])
    expect(getOrigins(reach, { type: 'break', at: { x: 5, y: 5 } })).toEqual([
      far,
    ])
  })

  it('keeps the space already chosen, else takes the nearest', () => {
    const current = { x: 0, y: 0 }
    expect(chooseOrigin([far, near], far, current)).toEqual(far)
    expect(chooseOrigin([far, near], current, current)).toEqual(near)
    expect(chooseOrigin([], current, current)).toBeUndefined()
  })

  it('makes the action', () => {
    expect(toAction('a', near, null)).toEqual({
      type: 'move',
      unit: 'a',
      to: near,
    })
    expect(toAction('a', near, { type: 'assist', unit: 'b' })).toEqual({
      type: 'assist',
      unit: 'a',
      target: 'b',
      to: near,
    })
  })

  it('uses the Style with a target only', () => {
    const attack = { type: 'attack', unit: 'b' } as const
    expect(toAction('a', near, attack, true)).toMatchObject({ style: true })
    expect(toAction('a', near, attack)).not.toHaveProperty('style')
    expect(toAction('a', near, null, true)).not.toHaveProperty('style')
  })
})

describe('boon and bane', () => {
  it('are chosen and cleared together', () => {
    const build = setTraits({ merges: 2 }, 'atk/def')
    expect(build).toEqual({ merges: 2, boon: 'atk', bane: 'def' })
    expect(getTraits(build)).toBe('atk/def')
    expect(setTraits(build, null)).toEqual({ merges: 2 })
    expect(getTraits({ merges: 2 })).toBeNull()
  })

  it('remove an ascended boon on the same stat', () => {
    expect(setTraits({ ascended: 'atk' }, 'atk/def').ascended).toBeUndefined()
    expect(setTraits({ ascended: 'spd' }, 'atk/def').ascended).toBe('spd')
  })
})

describe('support partners', () => {
  const team = [
    fighter('a', 'player'),
    fighter('b', 'player'),
    fighter('c', 'player'),
    fighter('d', 'enemy'),
  ]
  const pair = (a: string, b: string, rank: SupportRank = 'S') => ({
    units: [a, b] as [string, string],
    rank,
  })

  it('leave their previous partner', () => {
    const supports = setSupport([pair('a', 'b')], 'c', pair('c', 'a'))
    expect(supports).toEqual([pair('c', 'a')])
    expect(setSupport(supports, 'a')).toEqual([])
  })

  it('are two fighters of a team, with a rank they can have', () => {
    const active = (support: AllySupport, isEntwined = false) =>
      getActiveSupports([support], team, () => isEntwined)
    expect(active(pair('a', 'b'))).toEqual([pair('a', 'b')])
    expect(active(pair('a', 'd'))).toEqual([])
    expect(active(pair('a', 'removed'))).toEqual([])
    expect(active(pair('a', 'b', 'S+'))).toEqual([pair('a', 'b')])
    expect(active(pair('a', 'b', 'S+'), true)).toEqual([pair('a', 'b', 'S+')])
  })
})

describe('saved data', () => {
  const payload = (): IPayloadToSaveV1 => ({
    version: 1,
    map: createMap(),
    fighters: [fighter('a', 'player')],
  })

  it('accepts what the page saves', () => {
    const data = JSON.parse(JSON.stringify(payload()))
    expect(parsePayload(data)).toEqual(payload())
  })

  it('accepts what is placed in Aether Raids', () => {
    const data = {
      ...payload(),
      mode: 'aether_raids',
      structures: [
        {
          name: 'Bolt Tower (O)',
          side: 'offense',
          at: { x: 0, y: 1 },
          level: 15,
        },
        {
          name: 'Aether Fountain',
          side: 'defense',
          kind: 'resource',
          at: { x: 0, y: 7 },
        },
      ],
      traps: [{ kind: 'Bolt', decoy: true, at: { x: 1, y: 3 } }],
    } as IPayloadToSaveV1
    expect(parsePayload(data)).toEqual(data)
  })

  it.each([
    ['version', { version: 2 }],
    ['map', { map: { width: 6, height: 8, terrain: [] } }],
    ['terrain', { map: { ...createMap(3, 3), terrain: [['a'], [], []] } }],
    ['fighters', { fighters: [{ id: 'a' }] }],
    ['season', { seasons: ['Ice'] }],
    ['arena', { arena: 'yes' }],
    ['supports', { supports: [{ units: ['a'], rank: 'S' }] }],
    ['mode', { mode: 'arena' }],
    ['chaos', { chaos: 1 }],
    [
      'structure',
      { structures: [{ name: 'Tent', side: 'offense', at: { x: 0, y: 0 } }] },
    ],
    [
      'level',
      {
        structures: [
          {
            name: 'Fortress (O)',
            side: 'offense',
            at: { x: 0, y: 0 },
            level: 6,
          },
        ],
      },
    ],
    ['trap', { traps: [{ kind: 'Hex', at: { x: 9, y: 0 } }] }],
    [
      'reserve',
      { fighters: [{ ...fighter('a', 'player'), isReserve: 'yes' }] },
    ],
    ['build', { fighters: [{ ...fighter('a', 'player'), build: 'a' }] }],
  ])('refuses another %s', (_name, change) => {
    expect(() =>
      parsePayload({ ...payload(), ...change } as IPayloadToSaveV1),
    ).toThrow()
  })
})
