<template>
  <div>
    <v-select
      v-model="storeUnitsFilters.groupBy"
      :items="itemsForGroupBy"
      :label="label"
      density="compact"
      hide-details
    >
      <template
        v-if="$slots.append"
        #append
      >
        <slot name="append" />
      </template>
    </v-select>
    <div
      v-if="isDateGroupByField(storeUnitsFilters.groupBy)"
      class="mt-3 d-flex align-center"
    >
      <span class="mr-2">
        {{ t('units.groupBy.datePeriodsLabel') }}
      </span>
      <v-btn-toggle
        v-model="storeUnitsFilters.groupByDatePeriod"
        mandatory
        divided
        variant="outlined"
        density="compact"
        color="primary"
      >
        <v-btn
          v-for="period in DATE_PERIODS"
          :key="period"
          :value="period"
          size="small"
        >
          {{ t(`units.groupBy.datePeriods.${period}`) }}
        </v-btn>
      </v-btn-toggle>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  DATE_PERIODS,
  GROUP_BY_FIELDS,
  isDateGroupByField,
} from '~/utils/types/units-group-by'

defineProps<{
  label?: string
}>()

const { t } = useI18n()
const storeUnitsFilters = useStoreUnitsFilters()

const itemsForGroupBy = computed(() =>
  GROUP_BY_FIELDS.map((field) => ({
    value: field,
    title: t(`units.groupBy.fields.${field}`),
  })),
)
</script>
