<template>
  <div>
    <div class="d-flex">
      <v-btn-group
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          @click="weapons.clear()"
        >
          <v-icon>mdi-restart</v-icon>
        </v-btn>
      </v-btn-group>
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          v-for="weaponType in SORTED_WEAPON_COLORS"
          :key="weaponType"
          size="small"
          class="text-primary"
          :active="isWeaponAggregateActive[weaponType]"
          @click="toggleWeaponAggregate(weaponType)"
        >
          <AppIconWeaponType
            :weapon-type="weaponType"
            :size="size"
          />
        </v-btn>
      </v-btn-group>
    </div>
    <div
      v-for="(line, index) in SORTED_WEAPONS_MATRIX_FOR_UNITS_FILTERS"
      :key="index"
    >
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="isWeaponAggregateActive[SORTED_WEAPON_FAMILY_TYPES[index]]"
          @click="toggleWeaponAggregate(SORTED_WEAPON_FAMILY_TYPES[index])"
        >
          <AppIconWeaponType
            :weapon-type="SORTED_WEAPON_FAMILY_TYPES[index]"
            :size="size"
          />
        </v-btn>
      </v-btn-group>
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          v-for="weaponType in line"
          :key="weaponType"
          size="small"
          class="text-primary"
          :active="weapons.has(weaponType)"
          @click="toggleWeapon(weaponType)"
        >
          <AppIconWeaponType
            :weapon-type="weaponType"
            :size="size"
          />
        </v-btn>
      </v-btn-group>
      <v-btn-group
        v-if="index === 0"
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="weapons.has(WEAPON_C_ST)"
          @click="toggleWeapon(WEAPON_C_ST)"
        >
          <AppIconWeaponType
            :weapon-type="WEAPON_C_ST"
            :size="size"
          />
        </v-btn>
      </v-btn-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import difference from 'lodash-es/difference'

import { objectEntries, objectFromEntries } from '~/utils/functions/typeSafe'
import {
  WEAPON_C_ST,
  SORTED_WEAPONS_MATRIX_FOR_UNITS_FILTERS,
  SORTED_WEAPON_COLORS,
  SORTED_WEAPON_FAMILY_TYPES,
  WEAPON_AGGREGATIONS,
  type WeaponType,
  type ExtendedWeaponType,
  type AggregatedWeaponType,
} from '@/utils/types/weapons'

const weapons = defineModel<Set<ExtendedWeaponType>>('weapons', {
  required: true,
})
defineProps<{
  size: number
}>()

const isWeaponAggregateActive = computed(() =>
  objectFromEntries(
    objectEntries(WEAPON_AGGREGATIONS).map(([aggregate, weaponTypes]) => [
      aggregate,
      difference(weaponTypes, Array.from(weapons.value)).length === 0,
    ]),
  ),
)

function toggleWeapon(weaponType: WeaponType) {
  if (weapons.value.has(weaponType)) {
    weapons.value.delete(weaponType)
  } else {
    weapons.value.add(weaponType)
  }
}
function toggleWeaponAggregate(aggregate: AggregatedWeaponType) {
  const types = WEAPON_AGGREGATIONS[aggregate]
  if (isWeaponAggregateActive.value[aggregate]) {
    types.forEach((type) => weapons.value.delete(type))
  } else {
    types.forEach((type) => weapons.value.add(type))
  }
}
</script>
