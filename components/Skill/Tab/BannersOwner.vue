<template>
  <button
    v-tooltip:top="unit.nameForDisplay"
    type="button"
    :aria-label="unit.nameForDisplay"
    class="d-flex rounded-circle"
    @click="storeGlobals.showUnit(unit.id, TAB_BANNERS)"
  >
    <v-avatar
      :image="unit.image_url_for_portrait"
      :size="size"
    />
  </button>
</template>

<script setup lang="ts">
import { TAB_BANNERS, type IUnit } from '~/utils/types/units'

defineProps<{
  unit: IUnit
  size: number
}>()

const storeGlobals = useStoreGlobals()
</script>
