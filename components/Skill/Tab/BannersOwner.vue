<template>
  <v-avatar
    v-tooltip:top="unit.nameForDisplay"
    :image="unit.image_url_for_portrait"
    :size="size"
    class="cursor-pointer"
    @click="storeGlobals.showUnit(unit.id, TAB_BANNERS)"
  />
</template>

<script setup lang="ts">
import { TAB_BANNERS, type IUnit } from '~/utils/types/units'

defineProps<{
  unit: IUnit
  size: number
}>()

const storeGlobals = useStoreGlobals()
</script>
