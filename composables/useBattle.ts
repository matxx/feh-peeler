import isEqual from 'lodash-es/isEqual'
import type {
  Action,
  BattleEvent,
  BattleSetup,
  BattleState,
  Engine,
  Position,
} from 'feh-battle-simulator'
import { IllegalActionError } from 'feh-battle-simulator'

import {
  getAvailableSkill,
  type AvailableSkill,
} from '~/utils/functions/availableSkill'
import type { Target } from '~/utils/types/battle-simulator'
import {
  chooseOrigin,
  getOrigins,
  isSamePosition,
  toAction,
} from '~/utils/functions/battle-simulator'

export interface Step {
  // none for the start of the battle
  action?: Action
  state: BattleState
  events: BattleEvent[]
}

// a battle under way : its states, and what the player is about to do
export default function useBattle(engine: Ref<Engine | undefined>) {
  const steps = shallowRef<Step[]>([])
  const errorMessage = ref<string>()

  const state = computed(() => steps.value.at(-1)?.state)
  // the only unit which can play now, to end its Canto or its Cadenza
  const busyId = computed(
    () => state.value?.canto?.unit ?? state.value?.cadenza?.unit,
  )
  const canUndo = computed(() => steps.value.length > 1)

  const selectedId = ref<string>()
  const planned = ref<Position>()
  const target = ref<Target | null>(null)
  const isStyleActive = ref(false)

  const selected = computed(() =>
    state.value?.units.find((u) => u.id === selectedId.value && u.hp > 0),
  )
  const isPlayable = computed(() => {
    if (!state.value || !selected.value) return false
    if (busyId.value) return busyId.value === selected.value.id
    return selected.value.team === state.value.phase && !selected.value.acted
  })
  const fullReach = computed(() =>
    engine.value && state.value && selected.value
      ? engine.value.reach(state.value, selected.value.id)
      : undefined,
  )
  const style = computed(() => fullReach.value?.style ?? undefined)
  const canUseStyle = computed(() => isPlayable.value && !!style.value?.ready)
  // what the unit can do, with its Style once it is chosen
  const reach = computed(() =>
    fullReach.value && style.value && isStyleActive.value
      ? { ...fullReach.value, ...style.value }
      : fullReach.value,
  )
  // by unit id, to show them on the map
  const availableSkills = computed(() => {
    const skills: Record<string, AvailableSkill | undefined> = {}
    if (!engine.value || !state.value) return skills

    for (const unit of state.value.units) {
      if (unit.hp <= 0) continue
      skills[unit.id] = getAvailableSkill(
        state.value,
        unit,
        engine.value.reach(state.value, unit.id),
      )
    }
    return skills
  })
  // even by a unit which has already acted
  const canUseDuoSkill = computed(() => !!fullReach.value?.duo)
  const forecast = computed(() => {
    if (!engine.value || !state.value || !selected.value || !planned.value)
      return
    if (target.value?.type !== 'attack') return

    return engine.value.preview(state.value, {
      type: 'attack',
      unit: selected.value.id,
      target: target.value.unit,
      to: planned.value,
      ...(isStyleActive.value && { style: true }),
    })
  })

  function select(id?: string) {
    selectedId.value = id
    target.value = null
    isStyleActive.value = false
    planned.value = selected.value && { ...selected.value.position }
  }

  function toggleStyle() {
    if (!canUseStyle.value) return

    const isActive = !isStyleActive.value
    select(selected.value!.id)
    isStyleActive.value = isActive
  }

  // rules of the game which forbid something are told, everything else is a bug
  function attempt(run: () => Step): Step | undefined {
    errorMessage.value = undefined
    try {
      return run()
    } catch (error) {
      if (!(error instanceof IllegalActionError)) throw error
      errorMessage.value = error.message
    }
  }

  function start(setup: BattleSetup): boolean {
    const step = attempt(() => engine.value!.createBattle(setup))
    if (!step) return false

    steps.value = [step]
    select()
    return true
  }
  function stop() {
    steps.value = []
    errorMessage.value = undefined
    select()
  }

  function play(action: Action) {
    const step = attempt(() => engine.value!.apply(state.value!, action))
    if (!step) return

    steps.value = [...steps.value, { ...step, action }]
    select(busyId.value)
  }
  function confirm() {
    if (!isPlayable.value || !planned.value) return

    play(
      toAction(
        selected.value!.id,
        { ...planned.value },
        target.value,
        isStyleActive.value,
      ),
    )
  }
  // even once a foe is chosen
  function endCadenza() {
    if (!state.value?.cadenza) return

    select(busyId.value)
    confirm()
  }
  // the unit can still act
  function useDuoSkill() {
    if (!canUseDuoSkill.value) return

    const { id } = selected.value!
    play({ type: 'duo', unit: id })
    if (!busyId.value) select(id)
  }
  function endPhase() {
    play({ type: 'end_phase' })
  }
  function undo() {
    if (!canUndo.value) return

    steps.value = steps.value.slice(0, -1)
    errorMessage.value = undefined
    select(busyId.value)
  }

  function aim(newTarget: Target): boolean {
    if (!isPlayable.value || !reach.value) return false

    const origin = chooseOrigin(
      getOrigins(reach.value, newTarget),
      planned.value!,
      selected.value!.position,
    )
    if (!origin) return false

    planned.value = origin
    target.value = newTarget
    return true
  }

  const isTarget = (other: Target) => isEqual(target.value, other)

  // the first click on a target aims at it, the second one confirms
  function aimOrConfirm(newTarget: Target): boolean {
    if (!isTarget(newTarget)) return aim(newTarget)

    confirm()
    return true
  }

  function clickSpace(at: Position) {
    if (!state.value) return

    // the selected unit is drawn where it is about to go
    const there = state.value.units.find(
      (u) =>
        u.hp > 0 &&
        isSamePosition(
          u.id === selectedId.value ? planned.value : u.position,
          at,
        ),
    )
    if (there && there.id === selectedId.value) {
      if (target.value) target.value = null
      else if (isPlayable.value) confirm()
      else if (!busyId.value) select()
      return
    }
    if (there) {
      const type = there.team === selected.value?.team ? 'assist' : 'attack'
      if (aimOrConfirm({ type, unit: there.id })) return
      // Canto and Cadenza have to end first
      if (!busyId.value) select(there.id)
      return
    }
    if (aimOrConfirm({ type: 'break', at })) return
    if (
      isPlayable.value &&
      reach.value?.moves.some(({ to }) => isSamePosition(to, at))
    ) {
      planned.value = { ...at }
      target.value = null
      return
    }
    if (!busyId.value) select()
  }

  return {
    steps,
    state,
    errorMessage,
    busyId,

    selected,
    planned,
    target,
    isPlayable,
    reach,
    forecast,
    availableSkills,
    canUseDuoSkill,
    style,
    canUseStyle,
    isStyleActive,

    start,
    stop,
    confirm,
    endCadenza,
    useDuoSkill,
    toggleStyle,
    endPhase,
    canUndo,
    undo,
    clickSpace,
  }
}
