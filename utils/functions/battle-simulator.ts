import {
  ELEMENTS,
  STATS,
  SUPPORT_RANKS,
  TERRAINS,
  type Action,
  type AllySupport,
  type BattleMap,
  type BattleSetup,
  type Build,
  type CombatSide,
  type Element,
  type IgnoredEffect,
  type MoveType,
  type Position,
  type Reach,
  type SkillSet,
  type Stat,
  type Team,
  type Terrain,
} from 'feh-battle-simulator'

import {
  MAP_HEIGHT,
  MAP_SIZE_MAX,
  MAP_SIZE_MIN,
  MAP_WIDTH,
  TEAMS,
  TEAM_ENEMY,
  TEAM_PLAYER,
  type IFighter,
  type IPayloadToSaveV1,
  type Target,
} from '~/utils/types/battle-simulator'

// the forecast of the game stops there, whatever the damage
const HIGHEST_DAMAGE_SHOWN = 99

// as in the game: "59+99×3", where the strike of Potent Follow is counted
export function shownDamage(
  { aoeDamage, damage, potent, strikes }: CombatSide,
  isAreaShown = true,
) {
  if (damage === null) return '-'

  const count = strikes + (potent === null ? 0 : 1)
  return [
    aoeDamage !== null && isAreaShown ? `${aoeDamage}+` : '',
    Math.min(HIGHEST_DAMAGE_SHOWN, damage),
    count > 1 ? `×${count}` : '',
  ].join('')
}

// "map": no direct effect on a combat. A "note" is a detail of an effect which is simulated, and may change it.
export const isWrongInCombat = ({ kind }: Pick<IgnoredEffect, 'kind'>) =>
  kind !== 'map'

export const isSamePosition = (a?: Position | null, b?: Position | null) =>
  !!a && !!b && a.x === b.x && a.y === b.y

export const getDistance = (a: Position, b: Position) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

export function createMap(width = MAP_WIDTH, height = MAP_HEIGHT): BattleMap {
  return resizeMap({ width: 0, height: 0, terrain: [] }, width, height)
}

// new spaces are plains
export function resizeMap(
  map: BattleMap,
  width: number,
  height: number,
): BattleMap {
  return {
    width,
    height,
    terrain: Array.from({ length: height }, (_row, y) =>
      Array.from(
        { length: width },
        (_space, x): Terrain => map.terrain[y]?.[x] ?? 'plain',
      ),
    ),
  }
}

export function canStandOn(
  map: BattleMap,
  { x, y }: Position,
  moveType: MoveType,
): boolean {
  const terrain = map.terrain[y]?.[x]
  return !!terrain && TERRAINS[terrain].cost[moveType] !== null
}

// player units start at the bottom, foes at the top
export function getStartPosition(
  map: BattleMap,
  team: Team,
  moveType: MoveType,
  taken: Position[],
): Position | undefined {
  for (let row = 0; row < map.height; row++) {
    const y = team === TEAM_PLAYER ? row : map.height - 1 - row
    for (let x = 0; x < map.width; x++) {
      const position = { x, y }
      if (
        canStandOn(map, position, moveType) &&
        !taken.some((p) => isSamePosition(p, position))
      )
        return position
    }
  }
  return undefined
}

export function isSameSkillSet(a: SkillSet, b: SkillSet): boolean {
  const entries = (set: SkillSet) =>
    Object.entries(set)
      .filter(([, id]) => !!id)
      .map(([slot, id]) => `${slot}:${id}`)
      .sort()
      .join()
  return entries(a) === entries(b)
}

// a boon always comes with a bane: they are chosen together, as "atk/def"
export const TRAITS = STATS.flatMap((boon) =>
  STATS.filter((bane) => bane !== boon).map((bane) => `${boon}/${bane}`),
)

export const getTraits = ({ boon, bane }: Build) =>
  boon && bane ? `${boon}/${bane}` : null

export function setTraits(build: Build, traits: string | null): Build {
  const { boon: _boon, bane: _bane, ascended, ...others } = build
  const [boon, bane] = (traits?.split('/') ?? []) as Stat[]
  return {
    ...others,
    ...(boon && bane && { boon, bane }),
    // never the same stat as the boon
    ...(ascended && ascended !== boon && { ascended }),
  }
}

// the partner of a fighter, on both sides: the previous partners lose theirs
export function setSupport(
  supports: AllySupport[],
  fighterId: string,
  support?: AllySupport,
): AllySupport[] {
  const changed = [fighterId, ...(support?.units ?? [])]
  return [
    ...supports.filter(
      ({ units }) => !units.some((id) => changed.includes(id)),
    ),
    ...(support ? [support] : []),
  ]
}

// only between fighters who are still there; S+ needs an Entwined Hero, or a Bouquet
export function getActiveSupports(
  supports: AllySupport[],
  fighters: IFighter[],
  isEntwined: (fighter: IFighter) => boolean,
): AllySupport[] {
  return supports.flatMap(({ units, rank }) => {
    const pair = units.flatMap((id) => fighters.find((f) => f.id === id) ?? [])
    if (pair.length < 2 || pair[0]!.team !== pair[1]!.team) return []

    const isAllowed = rank !== 'S+' || pair.some(isEntwined)
    return [{ units: [units[0], units[1]], rank: isAllowed ? rank : 'S' }]
  })
}

export function toBattleSetup(
  map: BattleMap,
  fighters: IFighter[],
  seasons: Element[] = [],
  supports: AllySupport[] = [],
  arena = false,
): BattleSetup {
  const team = (name: Team) =>
    fighters
      .filter((fighter) => fighter.team === name)
      .map(({ id, heroId, skills, build, position }) => ({
        id,
        heroId,
        skills,
        build,
        position,
      }))
  return {
    map,
    seasons,
    arena,
    supports,
    player: team(TEAM_PLAYER),
    enemy: team(TEAM_ENEMY),
  }
}

// the spaces from where a unit can reach a target
export function getOrigins(reach: Reach, target: Target): Position[] {
  switch (target.type) {
    case 'attack':
      return reach.attacks.find((a) => a.target === target.unit)?.from ?? []
    case 'assist':
      return reach.assists.find((a) => a.target === target.unit)?.from ?? []
    case 'break':
      return (
        reach.breaks.find((b) => isSamePosition(b.at, target.at))?.from ?? []
      )
  }
}

// from the space already chosen when possible, else the nearest one
export function chooseOrigin(
  origins: Position[],
  planned: Position,
  current: Position,
): Position | undefined {
  return (
    origins.find((p) => isSamePosition(p, planned)) ??
    [...origins].sort(
      (a, b) => getDistance(a, current) - getDistance(b, current),
    )[0]
  )
}

export function toAction(
  unit: string,
  to: Position,
  target: Target | null,
  withStyle = false,
): Action {
  const style = withStyle && { style: true }
  switch (target?.type) {
    case 'attack':
    case 'assist':
      return { type: target.type, unit, target: target.unit, to, ...style }
    case 'break':
      return { type: 'break', unit, at: target.at, to, ...style }
    default:
      return { type: 'move', unit, to }
  }
}

// throws when the data is not a valid payload
export function parsePayload(data: IPayloadToSaveV1): IPayloadToSaveV1 {
  if (data?.version !== 1) throw new Error('unknown version')

  const { map, fighters, seasons = [], arena = false, supports = [] } = data
  const isSize = (size: unknown) =>
    Number.isInteger(size) &&
    (size as number) >= MAP_SIZE_MIN &&
    (size as number) <= MAP_SIZE_MAX
  if (
    !isSize(map?.width) ||
    !isSize(map.height) ||
    !Array.isArray(map.terrain) ||
    map.terrain.length !== map.height ||
    map.terrain.some(
      (row) =>
        !Array.isArray(row) ||
        row.length !== map.width ||
        row.some((terrain) => !Object.hasOwn(TERRAINS, terrain)),
    )
  )
    throw new Error('invalid map')
  if (
    !Array.isArray(fighters) ||
    fighters.some(
      (fighter) =>
        typeof fighter?.id !== 'string' ||
        typeof fighter.heroId !== 'string' ||
        !TEAMS.includes(fighter.team) ||
        !Number.isInteger(fighter.position?.x) ||
        !Number.isInteger(fighter.position?.y) ||
        typeof fighter.skills !== 'object' ||
        fighter.skills === null ||
        !['object', 'undefined'].includes(typeof fighter.build) ||
        fighter.build === null,
    )
  )
    throw new Error('invalid fighters')
  if (
    !Array.isArray(seasons) ||
    seasons.some((element) => !ELEMENTS.includes(element))
  )
    throw new Error('invalid seasons')
  if (typeof arena !== 'boolean') throw new Error('invalid arena')
  if (
    !Array.isArray(supports) ||
    supports.some(
      (support) =>
        !Array.isArray(support?.units) ||
        support.units.length !== 2 ||
        !SUPPORT_RANKS.includes(support.rank),
    )
  )
    throw new Error('invalid supports')

  return data
}
