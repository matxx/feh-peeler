<template>
  <BannerTimeline :occurrences="occurrences" />
</template>

<script setup lang="ts">
import type { IUnit } from '~/utils/types/units'

const props = defineProps<{
  unit: IUnit
}>()

const storeDataBanners = useStoreDataBanners()

const occurrences = computed(
  () => storeDataBanners.bannerOccurrencesByUnitId[props.unit.id] || [],
)
</script>
