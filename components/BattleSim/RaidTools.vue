<template>
  <div>
    <v-btn-toggle
      :model-value="side"
      mandatory
      divided
      density="compact"
      variant="outlined"
      class="mb-3"
      @update:model-value="chooseSide"
    >
      <v-btn
        v-for="value in SIDES"
        :key="value"
        :value="value"
        :color="TEAM_COLORS[structureTeam({ side: value })]"
        size="small"
      >
        {{ t(`battleSimulator.raid.sides.${value}`) }}
      </v-btn>
    </v-btn-toggle>

    <div class="d-flex ga-3">
      <v-select
        :model-value="chosen"
        :items="choices"
        :label="
          t(
            side === 'offense'
              ? 'battleSimulator.raid.structure'
              : 'battleSimulator.raid.structureOrTrap',
          )
        "
        density="compact"
        hide-details
        class="w-50"
        @update:model-value="choose"
      />
      <v-select
        v-if="levels > 1"
        :model-value="level"
        :items="range(levels, 0)"
        :label="t('battleSimulator.raid.level')"
        density="compact"
        hide-details
        @update:model-value="chooseLevel"
      />
    </div>

    <div class="d-flex flex-wrap ga-1 mt-3">
      <v-chip
        v-for="item in placed"
        :key="item.key"
        :prepend-icon="item.icon"
        :color="TEAM_COLORS[item.team]"
        :variant="item.isChosen ? 'flat' : 'tonal'"
        size="small"
        closable
        close-label="battleSimulator.remove"
        @click="pick(item)"
        @click:close="$emit('remove', item.at)"
      >
        {{ item.name }}
      </v-chip>
    </div>
  </div>
</template>

<script setup lang="ts">
import range from 'lodash-es/range'
import {
  RAID_STRUCTURES,
  TRAP_LEVELS,
  type Position,
  type RaidStructure,
  type RaidTrap,
  type TrapKind,
} from 'feh-battle-simulator'

import { TEAM_COLORS, TRAP_ICONS } from '~/utils/data/battle-simulator'
import {
  isSameStructure,
  isSameTrap,
  structureIcon,
  structureLevels,
  structureTeam,
} from '~/utils/functions/battle-simulator'
import { TEAM_ENEMY, type Brush } from '~/utils/types/battle-simulator'

type RaidBrush = Exclude<Brush, { type: 'terrain' }>

const SIDES: RaidStructure['side'][] = ['offense', 'defense']
const TRAP_KINDS = Object.keys(TRAP_LEVELS) as TrapKind[]

const { t } = useI18n()

const emit = defineEmits<{
  'update:brush': [brush?: Brush]
  // the level of what is already on the map
  'update:level': [brush: RaidBrush]
  remove: [at: Position]
}>()
const props = defineProps<{
  brush?: Brush
  structures: RaidStructure[]
  traps: RaidTrap[]
}>()

const raidBrush = computed(() =>
  props.brush?.type === 'terrain' ? undefined : props.brush,
)

const side = ref<RaidStructure['side']>('offense')
function chooseSide(value: RaidStructure['side']) {
  side.value = value
  if (raidBrush.value) emit('update:brush', undefined)
}

const trapName = ({ kind, decoy }: Pick<RaidTrap, 'kind' | 'decoy'>) =>
  t(`battleSimulator.raid.${decoy ? 'falseTraps' : 'traps'}.${kind}`)
const nameOf = (brush: RaidBrush) =>
  brush.type === 'trap' ? trapName(brush.item) : brush.item.name
const levelsOf = ({ type, item }: RaidBrush) =>
  type === 'trap'
    ? // a false one does nothing
      item.decoy
      ? 1
      : TRAP_LEVELS[item.kind]
    : structureLevels(item)

// what can be placed, at its highest level
const brushes = computed<RaidBrush[]>(() => [
  ...RAID_STRUCTURES.filter((s) => s.side === side.value).map(
    ({ levels, ...item }) => ({
      type: 'structure' as const,
      item: { ...item, level: levels },
    }),
  ),
  ...(side.value === 'defense'
    ? [false, true].flatMap((decoy) =>
        TRAP_KINDS.map((kind) => ({
          type: 'trap' as const,
          item: { kind, ...(decoy ? { decoy } : { level: TRAP_LEVELS[kind] }) },
        })),
      )
    : []),
])
const choices = computed(() => brushes.value.map(nameOf))
const chosen = computed(() =>
  raidBrush.value ? nameOf(raidBrush.value) : null,
)
const levels = computed(() => (raidBrush.value ? levelsOf(raidBrush.value) : 1))
const level = computed(() => raidBrush.value?.item.level ?? levels.value)

const placed = computed(() => {
  const toItem = (brush: RaidBrush, at: Position, icon: string) => {
    const name = nameOf(brush)
    const highest = levelsOf(brush)
    return {
      key: name,
      name:
        highest > 1
          ? t('battleSimulator.raid.placed', {
              name,
              level: brush.item.level ?? highest,
            })
          : name,
      isChosen: name === chosen.value,
      brush,
      at,
      icon,
      team: brush.type === 'trap' ? TEAM_ENEMY : structureTeam(brush.item),
    }
  }
  return [
    ...props.structures.map(({ at, ...item }) =>
      toItem({ type: 'structure', item }, at, structureIcon(item)),
    ),
    ...props.traps.map(({ at, ...item }) =>
      toItem({ type: 'trap', item }, at, TRAP_ICONS[item.kind]),
    ),
  ]
})

// with the level it already has on the map
function choose(name: string) {
  emit(
    'update:brush',
    placed.value.find(({ key }) => key === name)?.brush ??
      brushes.value.find((brush) => nameOf(brush) === name),
  )
}
function pick({ brush }: { brush: RaidBrush }) {
  side.value = brush.type === 'trap' ? 'defense' : brush.item.side
  emit('update:brush', brush)
}
function chooseLevel(value: number) {
  const brush = raidBrush.value
  if (!brush) return

  const changed = {
    ...brush,
    item: { ...brush.item, level: value },
  } as RaidBrush
  emit('update:brush', changed)
  const isPlaced =
    changed.type === 'trap'
      ? props.traps.some((trap) => isSameTrap(trap, changed.item))
      : props.structures.some((s) => isSameStructure(s, changed.item))
  if (isPlaced) emit('update:level', changed)
}
</script>
