import isEqual from 'lodash-es/isEqual'
import omit from 'lodash-es/omit'
import type { Action, BattleEvent, BattleState } from 'feh-battle-simulator'

// a part of a phase, under its title
export interface EventSection {
  title?:
    | { type: 'start' }
    | { type: 'duo'; unit: string }
    | { type: 'action'; unit: string; n: number }
  events: BattleEvent[]
}

// a skill gives something to a unit
export type GiftEvent = Extract<
  BattleEvent,
  { type: 'status' | 'stats_changed' | 'cooldown_changed' }
>

export type VeinEvent = Extract<BattleEvent, { type: 'vein' | 'vein_broken' }>

export interface CooldownChange {
  from: number
  to: number
}

export interface EventGroup {
  // several ones only for what a skill gives to the same units
  events: [BattleEvent, ...BattleEvent[]]
  // those which got the same thing, when the events have a unit
  units: string[]
  // of each unit: the same change can start from different cooldowns
  cooldowns: Record<string, CooldownChange[]>
}

export const isGift = (event: BattleEvent): event is GiftEvent =>
  event.type === 'status' ||
  event.type === 'stats_changed' ||
  event.type === 'cooldown_changed'

// what an event says, without the unit
function effectOf(event: BattleEvent) {
  switch (event.type) {
    case 'cleansed':
    case 'stripped':
      return { type: event.type }
    case 'cooldown_changed':
      return { type: event.type, change: event.to - event.from }
    default:
      return omit(event, 'unit')
  }
}

const hasSameSource = (a: BattleEvent, b: BattleEvent) =>
  'by' in a &&
  'by' in b &&
  'skillId' in a &&
  'skillId' in b &&
  a.by === b.by &&
  a.skillId === b.skillId

// all the events in a row of the same skill
function splitBySource(events: BattleEvent[]): BattleEvent[][] {
  const runs: BattleEvent[][] = []
  for (const event of events) {
    const run = runs.at(-1)
    if (run && hasSameSource(run[0]!, event)) run.push(event)
    else runs.push([event])
  }
  return runs
}

function groupByEffect(events: BattleEvent[]): EventGroup[] {
  const groups: EventGroup[] = []
  for (const event of events) {
    const unit = 'unit' in event ? event.unit : undefined
    let group =
      unit === undefined
        ? undefined
        : groups.find(
            (g) =>
              !g.units.includes(unit) &&
              isEqual(effectOf(g.events[0]), effectOf(event)),
          )
    if (!group) {
      group = { events: [event], units: [], cooldowns: {} }
      groups.push(group)
    }
    if (unit !== undefined) group.units.push(unit)
    if (event.type === 'cooldown_changed')
      group.cooldowns[event.unit] = [{ from: event.from, to: event.to }]
  }
  return groups
}

function groupByUnits(groups: EventGroup[]): EventGroup[] {
  const result: EventGroup[] = []
  for (const group of groups) {
    const same =
      isGift(group.events[0]) &&
      result.find(
        (g) =>
          isGift(g.events[0]) &&
          isEqual(new Set(g.units), new Set(group.units)),
      )
    if (!same) {
      result.push(group)
      continue
    }
    same.events.push(...group.events)
    for (const [unit, changes] of Object.entries(group.cooldowns))
      same.cooldowns[unit] = [...(same.cooldowns[unit] ?? []), ...changes]
  }
  return result
}

// what a skill gives in a row to the same units is a single thing to read
export const groupEvents = (events: BattleEvent[]): EventGroup[] =>
  splitBySource(events).flatMap((run) => groupByUnits(groupByEffect(run)))

// the unit which applied each vein: the one which destroys it can be of any team
export function getVeinOwners(events: BattleEvent[]): Map<VeinEvent, string> {
  const owners = new Map<VeinEvent, string>()
  const bySpace: Record<string, string> = {}
  for (const event of events) {
    if (event.type === 'vein') {
      owners.set(event, event.by)
      for (const { x, y } of event.at) bySpace[`${x},${y}`] = event.by
    } else if (event.type === 'vein_broken') {
      const owner = bySpace[`${event.at.x},${event.at.y}`]
      if (owner) owners.set(event, owner)
    }
  }
  return owners
}

interface Step {
  action?: Action
  state: Pick<BattleState, 'canto' | 'cadenza'>
  events: BattleEvent[]
}

export function toSections(steps: Step[]): EventSection[] {
  let n = 0
  return steps.flatMap(({ action, events }, i): EventSection[] => {
    if (!action || action.type === 'end_phase') {
      n = 0
      const start = events.findIndex((e) => e.type === 'phase_started') + 1
      const sections: EventSection[] = [{ events: events.slice(0, start) }]
      const rest = events.slice(start)
      // the event "after_start_of_turn" is its own title
      if (rest[0]?.type === 'after_start_of_turn')
        sections.push({ events: rest })
      else if (rest.length > 0)
        sections.push({ title: { type: 'start' }, events: rest })
      return sections
    }

    const { unit } = action
    if (action.type === 'duo') return [{ title: { type: 'duo', unit }, events }]

    // Canto and Cadenza are the rest of the same action
    const previous = steps[i - 1]?.state
    if (previous?.canto || previous?.cadenza) return [{ events }]

    n++
    return [{ title: { type: 'action', unit, n }, events }]
  })
}
