<!-- to compare with https://feheroes.fandom.com/wiki/Alfred:_Joyous_Snowdrop/Level_1-40_stats -->
<template>
  <v-container fluid>
    <v-row>
      <v-col
        cols="12"
        md="4"
      >
        <AppSelectUnit
          v-model="unitId"
          clearable
          label="Unit"
        />
      </v-col>
      <v-col
        cols="6"
        md="2"
      >
        <AppNumberInput
          v-model="rarity"
          :min="1"
          :max="MAX_RARITY"
          control-variant="stacked"
          density="compact"
          hide-details
          label="Rarity"
        />
      </v-col>
      <v-col
        cols="6"
        md="2"
      >
        <AppNumberInput
          v-model="level"
          :min="1"
          :max="MAX_LEVEL"
          control-variant="stacked"
          density="compact"
          hide-details
          label="Level"
        />
      </v-col>
      <v-col
        cols="6"
        md="2"
      >
        <v-select
          v-model="boon"
          :items="itemsForStats"
          clearable
          density="compact"
          hide-details
          label="Boon"
        />
      </v-col>
      <v-col
        cols="6"
        md="2"
      >
        <v-select
          v-model="bane"
          :items="itemsForStats"
          clearable
          density="compact"
          hide-details
          label="Bane"
        />
      </v-col>
    </v-row>

    <v-progress-linear
      v-if="isLoading"
      indeterminate
    />

    <template v-if="unitStat">
      <v-alert
        v-if="isNil(unitStat.bv_id)"
        type="warning"
        class="mt-3"
      >
        This unit has no bv_id: only levels 1 and 40 are exact.
      </v-alert>

      <v-table
        density="compact"
        class="mt-3"
      >
        <thead>
          <tr>
            <th>Level</th>
            <th
              v-for="stat in STATS"
              :key="stat"
            >
              {{ STATS_NAMES[stat] }}
            </th>
            <th>BST</th>
          </tr>
        </thead>
        <tbody>
          <!-- the selected level, then all levels -->
          <tr class="bg-primary font-weight-bold">
            <td>{{ level }}</td>
            <td
              v-for="stat in STATS"
              :key="stat"
            >
              {{ rows[level - 1].stats[stat] }}
            </td>
            <td>{{ rows[level - 1].bst }}</td>
          </tr>
          <tr
            v-for="row in rows"
            :key="row.level"
            class="cursor-pointer"
            :class="{ 'text-primary font-weight-bold': row.level === level }"
            @click="level = row.level"
          >
            <td>{{ row.level }}</td>
            <td
              v-for="stat in STATS"
              :key="stat"
            >
              {{ row.stats[stat] }}
            </td>
            <td>{{ row.bst }}</td>
          </tr>
        </tbody>
      </v-table>

      <div class="text-grey text-caption mt-3">
        Without merges. bv_id: {{ unitStat.bv_id ?? '-' }} — growth rates:
        {{
          STATS.map(
            (stat) =>
              `${STATS_NAMES[stat]} ${unitStat![`growth_rate_${stat}`]}%`,
          ).join(', ')
        }}
      </div>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import isNil from 'lodash-es/isNil'
import sum from 'lodash-es/sum'

import { unitStatsAtLevel } from '~/utils/functions/unit-stats'
import { MAX_LEVEL, MAX_RARITY } from '~/utils/types/score-calc'
import type { UnitId } from '~/utils/types/units'
import { STATS, STATS_NAMES, type Stat } from '~/utils/types/units-stats'

const storeDataUnits = useStoreDataUnits()
const storeDataUnitsStats = useStoreDataUnitsStats()
const storeDataGrowthVectors = useStoreDataGrowthVectors()
const { isLoading } = useDataStores([
  storeDataUnits,
  storeDataUnitsStats,
  storeDataGrowthVectors,
])
const { itemsForStats } = useSelects()

const unitId = ref<UnitId | null>(null)
const rarity = ref(MAX_RARITY)
const level = ref(MAX_LEVEL)
const boon = ref<Stat | null>(null)
const bane = ref<Stat | null>(null)

// a stat cannot be both the boon and the bane
watch(boon, (stat) => {
  if (stat && stat === bane.value) bane.value = null
})
watch(bane, (stat) => {
  if (stat && stat === boon.value) boon.value = null
})

const unitStat = computed(() =>
  unitId.value ? storeDataUnitsStats.statsById[unitId.value] : undefined,
)

const rows = computed(() => {
  if (!unitStat.value) return []

  return Array.from({ length: MAX_LEVEL }, (_, index) => {
    const stats = unitStatsAtLevel(unitStat.value!, {
      level: index + 1,
      rarity: rarity.value,
      boon: boon.value,
      bane: bane.value,
      growthVectors: storeDataGrowthVectors.growthVectors,
    })

    return {
      level: index + 1,
      stats,
      bst: sum(STATS.map((stat) => stats[stat])),
    }
  })
})
</script>
