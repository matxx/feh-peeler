<template>
  <div>
    <div class="d-flex ga-2 mb-2">
      <AppNumberInput
        :model-value="build.rarity ?? MAX_RARITY"
        :label="t('battleSimulator.build.rarity')"
        :min="1"
        :max="MAX_RARITY"
        control-variant="stacked"
        density="compact"
        hide-details
        @update:model-value="updateCount('rarity', $event, MAX_RARITY, 1)"
      />
      <!-- the stats at the other levels need the base vector of the hero -->
      <AppNumberInput
        :model-value="build.level ?? MAX_LEVEL"
        :label="t('battleSimulator.build.level')"
        :disabled="hero.baseVector === undefined"
        :min="1"
        :max="MAX_LEVEL"
        control-variant="stacked"
        density="compact"
        hide-details
        @update:model-value="updateCount('level', $event, MAX_LEVEL, 1)"
      />
    </div>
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
        :max="hero.maxDragonflowers"
        control-variant="stacked"
        density="compact"
        hide-details
        @update:model-value="
          updateCount('dragonflowers', $event, hero.maxDragonflowers)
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
        @update:model-value="update({ ascended: $event ?? undefined })"
      />
    </div>
    <div class="d-flex ga-2 mb-2">
      <v-select
        :model-value="build.support ?? null"
        :items="SUPPORT_RANKS"
        :label="t('battleSimulator.build.support')"
        clearable
        density="compact"
        hide-details
        @update:model-value="update({ support: $event ?? undefined })"
      />
      <v-select
        v-if="!hero.element"
        :model-value="build.blessing ?? null"
        :items="itemsForElements"
        :label="t('battleSimulator.build.blessing')"
        clearable
        density="compact"
        hide-details
        @update:model-value="update({ blessing: $event ?? undefined })"
      />
    </div>
    <div class="d-flex flex-wrap align-center ga-2">
      <v-number-input
        v-if="hero.maxVignettes > 0"
        :model-value="build.vignettes ?? 0"
        :label="t('battleSimulator.build.vignettes')"
        :min="0"
        :max="hero.maxVignettes"
        control-variant="stacked"
        density="compact"
        hide-details
        @update:model-value="
          updateCount('vignettes', $event, hero.maxVignettes)
        "
      />
      <v-checkbox
        v-if="!hero.isAided"
        :model-value="build.essence ?? false"
        :label="t('battleSimulator.build.essence')"
        density="compact"
        hide-details
        @update:model-value="update({ essence: $event || undefined })"
      />
      <v-checkbox
        v-if="hero.hasResplendent"
        :model-value="build.resplendent ?? false"
        :label="t('battleSimulator.build.resplendent')"
        density="compact"
        hide-details
        @update:model-value="update({ resplendent: $event || undefined })"
      />
    </div>
    <div class="d-flex ga-2 mt-2">
      <v-select
        :model-value="build.engage?.hero ?? null"
        :items="itemsForEmblems"
        :label="t('battleSimulator.build.engage')"
        clearable
        density="compact"
        hide-details
        @update:model-value="
          update({
            engage: $event ? { ...build.engage, hero: $event } : undefined,
          })
        "
      />
      <v-number-input
        v-if="build.engage"
        :model-value="build.engage.merges ?? 0"
        :label="t('battleSimulator.build.engageMerges')"
        :min="0"
        :max="MAX_MERGES"
        control-variant="stacked"
        density="compact"
        hide-details
        @update:model-value="
          update({
            engage: {
              ...build.engage,
              merges: toCount($event, MAX_MERGES),
            },
          })
        "
      />
      <v-select
        v-if="!ENTWINED_BOOSTS[hero.id]"
        :model-value="build.bouquet ?? null"
        :items="itemsForBouquets"
        :label="t('battleSimulator.build.bouquet')"
        clearable
        density="compact"
        hide-details
        @update:model-value="update({ bouquet: $event ?? undefined })"
      />
    </div>
    <div class="d-flex ga-2 mt-2">
      <v-select
        :model-value="build.chosenBy?.hero ?? null"
        :items="itemsForChosen"
        :label="t('battleSimulator.build.chosenBy')"
        clearable
        density="compact"
        hide-details
        @update:model-value="
          update({
            chosenBy: $event ? { ...build.chosenBy, hero: $event } : undefined,
          })
        "
      />
      <v-number-input
        v-if="build.chosenBy"
        :model-value="build.chosenBy.merges ?? 0"
        :label="t('battleSimulator.build.chosenMerges')"
        :min="0"
        :max="MAX_MERGES"
        control-variant="stacked"
        density="compact"
        hide-details
        @update:model-value="
          update({
            chosenBy: {
              ...build.chosenBy,
              merges: toCount($event, MAX_MERGES),
            },
          })
        "
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ENTWINED_BOOSTS,
  MAX_LEVEL,
  MAX_MERGES,
  MAX_RARITY,
  STATS,
  SUPPORT_RANKS,
  type Build,
  type Database,
  type Hero,
} from 'feh-battle-simulator'

import {
  getTraits,
  setTraits,
  TRAITS,
} from '~/utils/functions/battle-simulator'

const { t } = useI18n()
const { itemsForElements } = useSelects()

const emit = defineEmits<{ 'update:build': [build: Build] }>()
const props = defineProps<{
  build: Build
  hero: Hero
  database: Database
  // the Emblem Heroes engaged with its allies
  takenEmblems: string[]
  // the Chosen Heroes which grant their powers to its allies
  takenChosen: string[]
}>()

const statName = (stat: string) => t(`battleSimulator.stats.${stat}`)
const itemsForTraits = TRAITS.map((value) => {
  const [boon, bane] = value.split('/')
  return { value, title: `+${statName(boon!)} −${statName(bane!)}` }
})
const itemsForAscended = computed(() =>
  STATS.filter((stat) => stat !== props.build.boon).map((stat) => ({
    value: stat,
    title: `+${statName(stat)}`,
  })),
)

const toItem = ({ id, name }: Hero) => ({ value: id, title: name })
const itemsForEmblems = computed(() =>
  [...props.database.heroes.values()]
    .filter(
      ({ id, emblemSkill }) =>
        emblemSkill && id !== props.hero.id && !props.takenEmblems.includes(id),
    )
    .map(toItem),
)
const itemsForChosen = computed(() =>
  [...props.database.heroes.values()]
    .filter(
      ({ id, kind }) =>
        kind === 'chosen' &&
        id !== props.hero.id &&
        !props.takenChosen.includes(id),
    )
    .map(toItem),
)
const itemsForBouquets = computed(() =>
  [...props.database.heroes.values()]
    .filter(({ id }) => ENTWINED_BOOSTS[id])
    .map(toItem),
)

function update(change: Partial<Build>) {
  emit('update:build', { ...props.build, ...change })
}
function updateCount(
  key: 'rarity' | 'level' | 'merges' | 'dragonflowers' | 'vignettes',
  value: number | null,
  max: number,
  min = 0,
) {
  update({ [key]: toCount(value, max, min) })
}
function toCount(value: number | null, max: number, min = 0) {
  return Math.min(Math.max(Math.trunc(value ?? min), min), max)
}
</script>
