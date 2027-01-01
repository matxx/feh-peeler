<template>
  <v-btn size="small">
    <AppIconMoveType
      v-if="field === SORT_MOVE"
      :move-type="MOVE_I"
      :size="size"
    />
    <AppIconWeaponType
      v-if="field === SORT_WEAP"
      :weapon-type="WEAPON_A_SW"
      :size="size"
    />
    <v-icon
      v-if="field === SORT_NAME"
      :width="size"
      :height="size"
    >
      mdi-alphabetical-variant
    </v-icon>

    <v-icon class="icon-order">
      {{ order === ASC ? 'mdi-arrow-down-thin' : 'mdi-arrow-up-thin' }}
    </v-icon>
  </v-btn>
</template>

<script setup lang="ts">
import {
  ASC,
  SORT_NAME,
  SORT_MOVE,
  SORT_WEAP,
  type SortingField,
  type Order,
} from '@/utils/types/units-sorters'
import { MOVE_I } from '~/utils/types/moves'
import { WEAPON_A_SW } from '~/utils/types/weapons'

defineProps<{
  field: SortingField
  order: Order
  size: number
}>()
</script>

<style lang="scss" scoped>
.icon-order {
  position: absolute;
  bottom: 5px;
  right: 5px;
}
</style>
