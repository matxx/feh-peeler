<template>
  <v-btn
    icon
    size="x-small"
    :aria-label="t('units.filters.openFilters')"
    @click="storeGlobals.unitsFiltersDrawerIsOpen = true"
  >
    <v-icon :color="isAnyFilterActive ? 'primary' : undefined">
      mdi-filter
    </v-icon>
  </v-btn>
</template>

<script setup lang="ts">
const props = defineProps<{
  // when the name filter is in the drawer (instead of next to this button)
  includeName?: boolean
}>()

const { t } = useI18n()
const storeGlobals = useStoreGlobals()
const storeUnitsFilters = useStoreUnitsFilters()

const isAnyFilterActive = computed(
  () =>
    storeUnitsFilters.anyFilterActiveExceptName ||
    (props.includeName && storeUnitsFilters.searchNameIsActive),
)
</script>
