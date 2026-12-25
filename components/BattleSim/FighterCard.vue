<template>
  <v-card
    v-if="unit"
    :variant="selected ? 'tonal' : 'outlined'"
    :color="selected ? TEAM_COLORS[fighter.team] : undefined"
    class="mb-2"
  >
    <v-card-text class="pa-2">
      <div class="d-flex align-center">
        <CompoUnitThumbnail
          :unit="unit"
          :size="40"
          :size-corner="16"
          :margin="6"
          class="cursor-pointer"
          @click="storeGlobals.showUnit(unit.id)"
        />
        <button
          type="button"
          class="text-left flex-grow-1"
          :aria-pressed="selected"
          @click="$emit('select')"
        >
          <span class="d-block">
            {{ unit.nameForDisplay }}
            <span v-if="build.merges">+{{ build.merges }}</span>
          </span>
          <span class="text-caption text-medium-emphasis">{{ statsText }}</span>
        </button>
        <v-btn
          v-tooltip="t('battleSimulator.skills')"
          :icon="isOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          :aria-label="t('battleSimulator.skills')"
          :aria-expanded="isOpen"
          size="x-small"
          variant="text"
          @click="isOpen = !isOpen"
        />
        <v-btn
          v-tooltip="t('battleSimulator.remove')"
          icon="mdi-close"
          :aria-label="t('battleSimulator.remove')"
          size="x-small"
          variant="text"
          @click="$emit('remove')"
        />
      </div>

      <div class="d-flex flex-wrap align-center ga-1 mt-1">
        <v-btn
          v-for="kit in KITS"
          :key="kit"
          v-tooltip="t(`battleSimulator.kits.${kit}.help`)"
          size="x-small"
          :variant="
            isSameSkillSet(kits[kit], fighter.skills) ? 'flat' : 'tonal'
          "
          :color="
            isSameSkillSet(kits[kit], fighter.skills) ? 'primary' : undefined
          "
          :disabled="Object.keys(kits[kit]).length === 0"
          @click="$emit('update:skills', { ...kits[kit] })"
        >
          {{ t(`battleSimulator.kits.${kit}.label`) }}
        </v-btn>
        <v-spacer />
        <BattleSimMissingEffects
          :database="database"
          :skill-ids="Object.values(fighter.skills)"
        />
      </div>

      <div
        v-if="isOpen"
        class="mt-2"
      >
        <div class="d-flex ga-2 mb-2">
          <v-number-input
            :model-value="build.merges ?? 0"
            :label="t('battleSimulator.build.merges')"
            :min="0"
            :max="MAX_MERGES"
            control-variant="stacked"
            density="compact"
            hide-details
            @update:model-value="updateCount('merges', $event, MAX_MERGES)"
          />
          <v-number-input
            :model-value="build.dragonflowers ?? 0"
            :label="t('battleSimulator.build.dragonflowers')"
            :min="0"
            :max="maxDragonflowers"
            control-variant="stacked"
            density="compact"
            hide-details
            @update:model-value="
              updateCount('dragonflowers', $event, maxDragonflowers)
            "
          />
        </div>
        <div class="d-flex ga-2 mb-2">
          <v-select
            :model-value="getTraits(build)"
            :items="itemsForTraits"
            :label="t('battleSimulator.build.traits')"
            :placeholder="t('battleSimulator.build.neutral')"
            persistent-placeholder
            clearable
            density="compact"
            hide-details
            @update:model-value="$emit('update:build', setTraits(build, $event))"
          />
          <v-select
            :model-value="build.ascended ?? null"
            :items="itemsForAscended"
            :label="t('battleSimulator.build.ascended')"
            clearable
            density="compact"
            hide-details
            @update:model-value="updateAscended"
          />
        </div>
        <AppSelectSkill
          v-for="category in SKILL_CATEGORIES"
          :key="category"
          :model-value="skillIn(category as Slot)"
          :skill-category="category"
          :unit="unit"
          :placeholder="t(`skillsList.tabs.${category}`)"
          clearable
          class="mb-1"
          @update:model-value="updateSkill(category as Slot, $event)"
        />
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import {
  MAX_MERGES,
  STATS,
  type Build,
  type Database,
  type Engine,
  type KitName,
  type SkillSet,
  type Slot,
  type Stat,
} from 'feh-battle-simulator'

import { KITS, type IFighter } from '~/utils/types/battle-simulator'
import { TEAM_COLORS } from '~/utils/data/battle-simulator'
import { SKILL_CATEGORIES, type SkillId } from '~/utils/types/skills'
import {
  getTraits,
  isSameSkillSet,
  setTraits,
  TRAITS,
} from '~/utils/functions/battle-simulator'
import { objectFromEntries } from '~/utils/functions/typeSafe'

const { t } = useI18n()
const storeGlobals = useStoreGlobals()
const storeDataUnits = useStoreDataUnits()

const emit = defineEmits<{
  select: []
  remove: []
  'update:skills': [skills: SkillSet]
  'update:build': [build: Build]
}>()
const props = defineProps<{
  fighter: IFighter
  database: Database
  engine: Engine
  selected: boolean
}>()

const isOpen = ref(false)

const unit = computed(() => storeDataUnits.unitsById[props.fighter.heroId])
const kits = computed<Record<KitName, SkillSet>>(() =>
  objectFromEntries(
    KITS.map((kit) => [kit, props.database.kit(props.fighter.heroId, kit)]),
  ),
)
const build = computed<Build>(() => props.fighter.build ?? {})
const maxDragonflowers = computed(
  () => props.database.hero(props.fighter.heroId).maxDragonflowers,
)
const statName = (stat: string) => t(`battleSimulator.stats.${stat}`)
const itemsForTraits = TRAITS.map((value) => {
  const [boon, bane] = value.split('/')
  return { value, title: `+${statName(boon!)} −${statName(bane!)}` }
})
const itemsForAscended = computed(() =>
  STATS.filter((stat) => stat !== build.value.boon).map((stat) => ({
    value: stat,
    title: `+${statName(stat)}`,
  })),
)
const statsText = computed(() =>
  Object.values(
    props.engine.stats(
      props.fighter.heroId,
      props.fighter.skills,
      build.value,
    ),
  ).join(' / '),
)

const skillIn = (slot: Slot) =>
  props.fighter.skills[slot] as SkillId | undefined

function updateCount(
  key: 'merges' | 'dragonflowers',
  value: number | null,
  max: number,
) {
  const count = Math.min(Math.max(Math.trunc(value ?? 0), 0), max)
  emit('update:build', { ...build.value, [key]: count })
}
function updateAscended(ascended: Stat | null) {
  emit('update:build', { ...build.value, ascended: ascended ?? undefined })
}
function updateSkill(slot: Slot, skillId?: SkillId | null) {
  const { [slot]: _previous, ...others } = props.fighter.skills
  emit('update:skills', skillId ? { ...others, [slot]: skillId } : others)
}
</script>
