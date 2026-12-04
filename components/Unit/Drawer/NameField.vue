<template>
  <v-text-field
    v-model="storeUnitsFilters.filters.name"
    :loading="storeUnitsFilters.isUpdating"
    :color="storeUnitsFilters.searchNameIsActive ? 'success' : 'primary'"
    :counter="storeUnitsFilters.searchNameCounter"
    density="compact"
    clearable
    :label="t('global.unitName')"
    :error-messages="storeUnitsFilters.searchNameErrorMessages"
  >
    <template
      v-if="withOpenButton"
      #prepend
    >
      <UnitDrawerOpenButton />
    </template>
  </v-text-field>
</template>

<script setup lang="ts">
defineProps<{
  // on mobile, when the field is in the page (instead of in the drawer)
  withOpenButton?: boolean
}>()

const { t } = useI18n()
const storeUnitsFilters = useStoreUnitsFilters()
</script>
