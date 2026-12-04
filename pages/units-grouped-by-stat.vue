<template>
  <div :class="{ 'groups--mobile': mobile }">
    <!-- on mobile, group by is in the page (in the drawer otherwise) -->
    <UnitDrawerGroupBy
      v-if="mobile"
      :label="t('scores.headers.groupBy')"
      class="mb-3"
    />
    <div ref="mobile-units-filter-name" />

    <template v-if="groupByField">
      <!--
        Hidden copy of every group label: its width sets the width of the
        first column, so the column does not change size as the virtual
        scroller adds/removes rows.
      -->
      <div
        class="groups__key-sizer"
        aria-hidden="true"
      >
        <div ref="keySizer">
          <!-- one block per label (icons are inline), to measure the widest -->
          <div
            v-for="group in groups"
            :key="group.key"
          >
            <UnitGroupByKey
              :field="groupByField"
              :group-key="group.key"
              :icon-size="iconSize"
            />
          </div>
        </div>
      </div>

      <div
        class="groups__line"
        :style="keyWidthStyle"
      >
        <h4
          v-tooltip="t('units.groupBy.sortTooltip')"
          class="groups__key groups__key--sortable"
          @click="toggleOrder"
        >
          <span
            ref="headerKey"
            class="groups__key-header d-inline-flex align-center"
          >
            {{ t(`units.groupBy.fields.${groupByField}`) }}
            <v-icon
              size="x-small"
              class="ml-1"
            >
              {{ order === ASC ? 'mdi-sort-ascending' : 'mdi-sort-descending' }}
            </v-icon>
          </span>
        </h4>
        <h4 class="groups__units">
          {{ t('scores.headers.units') }}
        </h4>
      </div>
      <client-only>
        <DynamicScroller
          :items="groups"
          :min-item-size="MIN_ROW_HEIGHT"
          key-field="key"
          page-mode
        >
          <template #default="{ item, index, active }">
            <DynamicScrollerItem
              :item="item"
              :active="active"
              :data-index="index"
              :size-dependencies="[item.units.length]"
            >
              <div
                class="groups__line"
                :style="keyWidthStyle"
              >
                <div class="groups__key pt-4">
                  <UnitGroupByKey
                    :field="groupByField"
                    :group-key="item.key"
                    :icon-size="iconSize"
                  />
                </div>
                <UnitListThumbnailsHorizontal
                  :units="item.units"
                  :size="size"
                  :size-corner="sizeCorner"
                  class="groups__units"
                />
              </div>

              <v-divider />
            </DynamicScrollerItem>
          </template>
        </DynamicScroller>
      </client-only>
    </template>
  </div>
</template>

<script setup lang="ts">
import groupBy from 'lodash-es/groupBy'

import {
  ASC,
  DESC,
  createDefaultSortersForUnitsByMaxScore,
  type Order,
} from '~/utils/types/units-sorters'
import {
  getDefaultGroupByOrder,
  getGroupByKey,
  sortGroupByKeys,
} from '~/utils/types/units-group-by'

definePageMeta({
  layout: 'units-filters',
})

const { t } = useI18n()
const { mobile } = useDisplay()
const storeGlobals = useStoreGlobals()

const div = useTemplateRef('mobile-units-filter-name')
onMounted(() => {
  storeGlobals.setMobileUnitFilterElem(div.value)
})
onBeforeUnmount(() => {
  storeGlobals.setMobileUnitFilterElem()
})

const storeDataUnits = useStoreDataUnits()
const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()

onMounted(() => {
  storeDataUnits.load()
  storeDataUnitsAvailabilities.load()
})

const size = 40
const sizeCorner = 15
const iconSize = 24
// horizontal padding of the first column (each side)
const KEY_PADDING = 8
// horizontal scroller height + divider
const MIN_ROW_HEIGHT = 61

const storeUnitsFilters = useStoreUnitsFilters()
storeUnitsFilters.$reset()
storeUnitsFilters.sorters = createDefaultSortersForUnitsByMaxScore()

const groupByField = computed(() => storeUnitsFilters.groupBy)

const reversed = ref(false)
watch(groupByField, () => {
  reversed.value = false
})
const order = computed<Order>(() => {
  if (!groupByField.value) return ASC

  const defaultOrder = getDefaultGroupByOrder(groupByField.value)
  if (!reversed.value) return defaultOrder

  return defaultOrder === ASC ? DESC : ASC
})
function toggleOrder() {
  reversed.value = !reversed.value
}

const unitsByKey = computed(() => {
  const field = groupByField.value
  if (!field) return {}

  const datePeriod = storeUnitsFilters.groupByDatePeriod

  return groupBy(storeUnitsFilters.unitsFilteredSorted, (unit) =>
    getGroupByKey(unit, field, datePeriod),
  )
})
const groups = computed(() => {
  const field = groupByField.value
  if (!field) return []

  return sortGroupByKeys(unitsByKey.value, field, order.value).map((key) => ({
    key,
    units: unitsByKey.value[key] ?? [],
  }))
})

// width of the first column = widest label among ALL groups (not only the
// ones currently rendered by the virtual scroller) or the header
const { width: keySizerWidth } = useElementSize(useTemplateRef('keySizer'))
const { width: headerKeyWidth } = useElementSize(useTemplateRef('headerKey'))
const keyWidthStyle = computed(() => {
  const width = Math.max(keySizerWidth.value, headerKeyWidth.value)
  if (!width) return undefined

  return {
    '--groups-key-width': `${Math.ceil(width) + 2 * KEY_PADDING}px`,
  }
})
</script>

<style lang="scss" scoped>
.groups__line {
  display: flex;
}
.groups__key {
  /* cap it so that long labels (themes) wrap instead of eating the screen */
  flex: 0 0 min(var(--groups-key-width, 180px), 40vw);
  padding: 0 8px; /* = KEY_PADDING */

  display: flex;
  align-items: start;
  justify-content: center;
  text-align: center;
}
.groups__key-sizer {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;

  > div {
    width: max-content;
    white-space: nowrap;
  }
}
.groups__key--sortable {
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}
.groups__units {
  flex: 1;
  min-width: 0;
}

/* save horizontal space for the units on small screens */
.groups--mobile {
  .groups__key,
  .groups__key-sizer,
  h4.groups__units {
    font-size: 0.875rem;
  }
  .groups__key--sortable {
    white-space: normal;
  }
  /* header wraps on each word, so it does not widen the column */
  .groups__key-header {
    width: min-content;
  }
}
</style>
