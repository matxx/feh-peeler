<template>
  <div>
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
  </div>
</template>

<script setup lang="ts">
import {
  MAX_MERGES,
  STATS,
  SUPPORT_RANKS,
  type Build,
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
const props = defineProps<{ build: Build; hero: Hero }>()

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

function update(change: Partial<Build>) {
  emit('update:build', { ...props.build, ...change })
}
function updateCount(
  key: 'merges' | 'dragonflowers' | 'vignettes',
  value: number | null,
  max: number,
) {
  const count = Math.min(Math.max(Math.trunc(value ?? 0), 0), max)
  update({ [key]: count })
}
</script>
