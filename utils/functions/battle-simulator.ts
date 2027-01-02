import {
  ELEMENTS,
  RAID_STRUCTURES,
  STATS,
  SUPPORT_RANKS,
  TERRAINS,
  TRAP_LEVELS,
  readGameMap,
  type Action,
  type AllySupport,
  type BattleMap,
  type BattleSetup,
  type Build,
  type CombatSide,
  type Database,
  type GameMapRow,
  type Hero,
  type IgnoredEffect,
  type MoveType,
  type Position,
  type RaidStructure,
  type RaidTrap,
  type Reach,
  type SkillSet,
  type Stat,
  type Team,
  type Terrain,
  type UnitSetup,
} from 'feh-battle-simulator'

import { STRUCTURE_ICONS } from '~/utils/data/battle-simulator'
import {
  MAP_HEIGHT,
  MAP_SIZE_MAX,
  MAP_SIZE_MIN,
  MAP_WIDTH,
  MODES,
  MODE_AETHER_RAIDS,
  MODE_RIVAL_DOMAINS,
  MODE_STANDARD,
  TEAMS,
  TEAM_ENEMY,
  TEAM_PLAYER,
  type BattleMode,
  type IBattlePlan,
  type IChosenMap,
  type IFighter,
  type IPayloadToSaveV1,
  type Target,
} from '~/utils/types/battle-simulator'
import type { UnitId } from '~/utils/types/units'
import type { WeaponType } from '~/utils/types/weapons'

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

// the fortresses and the camps are only in Rival Domains
export function mapInMode(map: BattleMap, mode: BattleMode): BattleMap {
  if (mode === MODE_RIVAL_DOMAINS) return map

  return {
    ...map,
    terrain: map.terrain.map((row) =>
      row.map((terrain) => (TERRAINS[terrain].base ? 'plain' : terrain)),
    ),
  }
}

export const isOnMap = (map: BattleMap, { x, y }: Position) =>
  map.terrain[y]?.[x] !== undefined

// as feh-data writes it: "Red Tome"
export const weaponTypeOf = ({ color, weapon }: Hero) =>
  `${color} ${weapon}` as WeaponType

const structureBaseName = (name: string) => name.replace(/ \([OD]\)$/, '')

export const structureIcon = ({ name }: Pick<RaidStructure, 'name'>) =>
  STRUCTURE_ICONS[structureBaseName(name)] ?? 'mdi-domain'

// raiders are the team of the player
export const structureTeam = ({ side }: Pick<RaidStructure, 'side'>): Team =>
  side === 'offense' ? TEAM_PLAYER : TEAM_ENEMY

export const structureLevels = ({ name }: Pick<RaidStructure, 'name'>) =>
  RAID_STRUCTURES.find((s) => s.name === name)?.levels ?? 1

// only one of each: the previous one is moved
export const isSameStructure = (
  a: Pick<RaidStructure, 'name'>,
  b: Pick<RaidStructure, 'name'>,
) => a.name === b.name
export const isSameTrap = (
  a: Pick<RaidTrap, 'kind' | 'decoy'>,
  b: Pick<RaidTrap, 'kind' | 'decoy'>,
) => a.kind === b.kind && !!a.decoy === !!b.decoy

export const removeAt = <T extends { at: Position }>(
  items: T[],
  at: Position,
): T[] => items.filter((item) => !isSamePosition(item.at, at))

export function canStandOn(
  { map, structures = [] }: Pick<IBattlePlan, 'map' | 'structures'>,
  position: Position,
  moveType: MoveType,
  team: Team,
): boolean {
  const terrain = map.terrain[position.y]?.[position.x]
  if (!terrain) return false

  const { base, cost } = TERRAINS[terrain]
  return (
    cost[moveType] !== null &&
    (!base || base.team === team) &&
    !structures.some(
      ({ at, name }) =>
        isSamePosition(at, position) &&
        structureBaseName(name) !== 'Calling Circle',
    )
  )
}

const isTaken = (taken: Position[], position: Position) =>
  taken.some((p) => isSamePosition(p, position))

// player units start at the bottom, foes at the top, unless the map tells where
export function getStartPosition(
  plan: Pick<IBattlePlan, 'map' | 'structures' | 'gameMap'>,
  team: Team,
  moveType: MoveType,
  taken: Position[],
): Position | undefined {
  const { map, gameMap } = plan
  const isFree = (position: Position) =>
    canStandOn(plan, position, moveType, team) && !isTaken(taken, position)
  const start = team === TEAM_PLAYER && gameMap?.starts.find(isFree)
  if (start) return { ...start }

  for (let row = 0; row < map.height; row++) {
    const y = team === TEAM_PLAYER ? row : map.height - 1 - row
    for (let x = 0; x < map.width; x++) if (isFree({ x, y })) return { x, y }
  }
  return undefined
}

// the plan on a map of the game: with its foes, and the team it gives to the player if any
export function onGameMap(
  plan: IBattlePlan,
  { id, name, row }: { id: string; name: string; row: GameMapRow },
  database: Database,
  createId: () => string,
): IBattlePlan {
  const { mode = MODE_STANDARD, structures = [], traps = [] } = plan
  const { map, starts, leftOut, ...units } = readGameMap(row)
  const toFighters = (
    team: Team,
    setups: (UnitSetup & { turn?: number })[],
  ): IFighter[] =>
    setups
      // the data may be older than the maps
      .filter(
        ({ heroId, skills }) =>
          database.heroes.has(heroId) &&
          Object.values(skills).every((skill) => database.skills.has(skill)),
      )
      .map(({ heroId, turn, ...unit }) => ({
        ...unit,
        id: createId(),
        team,
        heroId: heroId as UnitId,
        ...(turn && { turn, isReserve: true }),
      }))
  const given = toFighters(TEAM_PLAYER, units.player)
  const foes = toFighters(TEAM_ENEMY, [...units.enemy, ...units.reinforcements])
  const expected =
    units.player.length + units.enemy.length + units.reinforcements.length
  const gameMap: IChosenMap = {
    id,
    name,
    starts,
    ...(row.turns && { turns: row.turns }),
    ...(row.defend && { defend: row.defend }),
    leftOut: leftOut + expected - given.length - foes.length,
  }

  // those of the previous map leave
  const own = plan.fighters.filter(({ baseStats }) => !baseStats)
  // the maps of the other modes have no foes
  const kept =
    mode === MODE_STANDARD
      ? foes
      : own.filter(({ team }) => team === TEAM_ENEMY)
  const taken = kept
    .filter(({ isReserve }) => !isReserve)
    .map(({ position }) => position)
  const isPlain = ({ at }: { at: Position }) =>
    map.terrain[at.y]?.[at.x] === 'plain'
  const result: IBattlePlan = {
    ...plan,
    map,
    gameMap,
    fighters: [],
    structures: structures.filter(isPlain),
    traps: traps.filter(isPlain),
  }
  let places = starts.length
  const team = own
    .filter((fighter) => fighter.team === TEAM_PLAYER)
    .map((fighter) => {
      if (fighter.isReserve) return fighter

      const { moveType } = database.hero(fighter.heroId)
      const position =
        starts.length === 0 || places-- > 0
          ? getStartPosition(result, TEAM_PLAYER, moveType, taken)
          : undefined
      if (!position) return { ...fighter, isReserve: true }

      taken.push(position)
      return { ...fighter, position }
    })
  result.fighters = [...(given.length > 0 ? given : team), ...kept]
  return result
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

const toUnitSetup = ({
  id,
  heroId,
  skills,
  build,
  position,
  baseStats,
  cooldown,
}: IFighter): UnitSetup => ({
  id,
  heroId,
  skills,
  build,
  position,
  ...(baseStats && { baseStats }),
  ...(cooldown !== undefined && { cooldown }),
})

export function toBattleSetup({
  map,
  fighters,
  mode = MODE_STANDARD,
  seasons = [],
  supports = [],
  arena = false,
  chaos = false,
  structures = [],
  traps = [],
}: IBattlePlan): BattleSetup {
  const team = (name: Team, isReserve = false): UnitSetup[] =>
    fighters
      .filter((f) => f.team === name && !!f.isReserve === isReserve && !f.turn)
      .map(toUnitSetup)
  const [playerReserve, enemyReserve] = TEAMS.map((name) => team(name, true))
  const reinforcements = fighters.flatMap((fighter) =>
    fighter.turn ? { ...toUnitSetup(fighter), turn: fighter.turn } : [],
  )
  const brigades = {
    ...(playerReserve!.length > 0 && { player: { units: playerReserve! } }),
    ...(enemyReserve!.length > 0 && { enemy: { units: enemyReserve! } }),
  }
  const isPresent = (id: string) =>
    mode === MODE_RIVAL_DOMAINS ||
    !fighters.find((fighter) => fighter.id === id)?.isReserve
  return {
    map: mapInMode(map, mode),
    seasons,
    arena: arena && mode === MODE_STANDARD,
    supports: supports.filter(({ units }) => units.every(isPresent)),
    player: team(TEAM_PLAYER),
    enemy: team(TEAM_ENEMY),
    ...(reinforcements.length > 0 && { reinforcements }),
    ...(mode === MODE_AETHER_RAIDS && {
      aetherRaids: {
        chaos,
        structures,
        traps,
        reinforcements: {
          ...(playerReserve![0] && { offense: playerReserve![0] }),
          ...(enemyReserve![0] && { defense: enemyReserve![0] }),
        },
      },
    }),
    ...(mode === MODE_RIVAL_DOMAINS &&
      Object.keys(brigades).length > 0 && { brigades }),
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

  const {
    map,
    gameMap,
    fighters,
    mode = MODE_STANDARD,
    seasons = [],
    arena = false,
    supports = [],
    chaos = false,
    structures = [],
    traps = [],
  } = data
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
        fighter.build === null ||
        !['boolean', 'undefined'].includes(typeof fighter.isReserve) ||
        (fighter.baseStats !== undefined &&
          STATS.some((stat) => !Number.isInteger(fighter.baseStats![stat]))) ||
        ![fighter.cooldown ?? 0, fighter.turn ?? 0].every(Number.isInteger),
    )
  )
    throw new Error('invalid fighters')
  if (
    gameMap !== undefined &&
    (typeof gameMap?.name !== 'string' ||
      !Array.isArray(gameMap.starts) ||
      gameMap.starts.some((at) => !at || !isOnMap(map, at)))
  )
    throw new Error('invalid game map')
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
  if (!MODES.includes(mode)) throw new Error('invalid mode')
  if (typeof chaos !== 'boolean') throw new Error('invalid chaos')

  const isLevel = (level: unknown, levels: number) =>
    level === undefined ||
    (Number.isInteger(level) &&
      (level as number) >= 1 &&
      (level as number) <= levels)
  const isPlaced = (at?: Position) => !!at && isOnMap(map, at)
  if (
    !Array.isArray(structures) ||
    structures.some(
      (structure) =>
        !RAID_STRUCTURES.some(
          ({ name, side }) =>
            name === structure?.name && side === structure.side,
        ) ||
        !isPlaced(structure.at) ||
        !isLevel(structure.level, structureLevels(structure)),
    )
  )
    throw new Error('invalid structures')
  if (
    !Array.isArray(traps) ||
    traps.some(
      (trap) =>
        !Object.hasOwn(TRAP_LEVELS, trap?.kind) ||
        !isPlaced(trap.at) ||
        !isLevel(trap.level, TRAP_LEVELS[trap.kind]) ||
        !['boolean', 'undefined'].includes(typeof trap.decoy),
    )
  )
    throw new Error('invalid traps')

  return data
}
